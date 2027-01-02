// 五　沖の返事。最後の戦いの前、夜明け、次の夜、成績
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    /// <summary>kara 0 = 沖の影が来る前、1 = 夜明け、2 = 次の夜（灯りの部屋）</summary>
    public sealed class Maku5 : Aruku
    {
        readonly int kara; Yaku mio, him, kame, ko, mago, obaa, ryo, syoki, onna, ni, haha, yo, tu; TouUe ue; float oki = -1, wa = 99, hi, hento = 99; V3 waP; public Maku5(int kara) { this.kara = kara; }

        public override void Hajime()
        {
            app.ba = app.se; app.Teikoku(0, true); app.se.iwamiti = kara == 0; ie = ieM = 0; umi = umiM = kara == 0 ? -.5f : -.42f; app.Yoru(Sora.Hikaru);
            if (kara == 2) { Hajime2(); base.Hajime(); app.yuka = TouUe.Y + .02f; return; }
            Tai("kash", 45.8f, 10.9f); tuite = false; foreach (var y in tai) y.hidari = false; mio = Hito_("g2", "澪", 47.9f, 11.5f); mio.akari = true; mio.akaK = .7f; ryo = Hito_("g8", "漁師", 41.5f, 13.3f); ryo.akari = true; ryo.akaK = .4f; ko = Hito_("g4", "数えている子", 40.3f, 12.2f); him = Hito_("him", "灯守", 50.2f, 12.6f, false); him.kabe = false; him.tomosi = 1; him.hikaru = .30f; him.sya = 1.2f;
            if (kara == 0) { K.x = 46.2f; A.x = 45.0f; H.x = 43.9f; H.z = 10.6f; S.x = 42.8f; him.miru = false; him.hidari = false; app.pg.Kyoku("", 0); Kam(44, 3.1f, 15, 16, .03f, 1); KamSugu(); }
            else
            {
                mago = Hito_("g0", "孫", 38.7f, 11.0f); obaa = Hito_("g1", "魚屋のおばあさん", 37.8f, 11.7f); haha = Hito_("g3", "若い母親", 36.9f, 12.8f); tu = Hito_("g7", "釣りの少年", 39.5f, 13.9f); ni = Hito_("g5", "荷運びの人", 40.4f, 12.8f); syoki = Hito_("g6", "町の書記", 41.3f, 11.7f); onna = Hito_("g10", "町の女の人", 45.0f, 12.9f); yo = Hito_("g9", "夜回りのおじさん", 44.0f, 13.6f); foreach (var h in new[] { obaa, haha, tu, ni, syoki, onna, yo }) { h.akari = true; h.akaK = .30f; }
                kame = Hito_("kame", "", 43.1f, 12.3f); kame.kabe = false; kame.sya = .9f; K.x = 45.8f; K.z = 10.9f; A.x = 46.7f; A.z = 11.3f; H.x = 47.6f; H.z = 10.9f; S.x = 48.5f; S.z = 11.4f; mio.x = 49.3f; mio.z = 11.9f; ryo.x = 42.0f; ryo.z = 14.0f; ko.x = 42.5f; ko.z = 11.4f; him.x = 50.9f; him.z = 13.3f; Kam(43.7f, 2.5f, 14.4f, 15.2f, .115f, 1); KamSugu();
            }
            base.Hajime();
        }
        protected override IEnumerator Hajimari() { return kara == 0 ? Mae() : kara == 1 ? Yoake() : Tugi(); }

        // ---- 沖の影が来る ----
        IEnumerator Mae()
        {
            yield return .5f; Makudai(5); Oto("oonami", -5, .8f); Yurasu(.5f); yield return 2.2f; oki = 0; Oto("naku", -6, .7f); yield return 2.6f; Minna(44.5f); Kam(44.9f, 1.75f, 12.2f, 10.2f, .12f, 1.2f); yield return 1.1f; ryo.Su("yubi", 1); yield return Han("漁師", "来るぞ！", "漁師", "足の裏が、しびれてる。……こんなのは、はじめてだ！"); ryo.su = null; yield return .3f;
            Oto("otiru", 2, .8f); foreach (var y in tai) y.Kimo(0); yield return .35f; Kam(47.6f, 2.2f, 12.2f, 10.4f, .12f, 4); him.miru = true; him.Su("kama", 1); for (float t = 0; t < .5f; t += app.dt) { float u = t / .5f; him.oy = 15 * (1 - u * u); yield return null; } him.oy = 0; him.Su("kuzu", 1); Oto("kudaku", -7); Yurasu(1.6f); for (int i = 0; i < 4; i++) app.Chiru(new V3(him.x + M.R(-1, 1), .5f, him.z - .4f), 22, 0xa08868, 5, 7, 1.1f, .10f, .7f); H.Su("hurt", 3, false); mio.Su("odoroku", 2); yield return 1.1f; H.su = mio.su = null; him.su = null; Minna(50); yield return Han("h_fluster", "わっ……！　ほんとに、飛びおりた……！"); yield return .4f;
            yield return Iku(mio, 48.7f, 11.9f, 2); yield return Han("澪", "……灯守。あんた、まだ、動けるの。"); yield return .5f; yield return Han("灯守", "……灯リ、ヨシ。"); yield return .6f; mio.Su("utumuku", 2); yield return Han("澪", "……ばかね。"); mio.su = null; yield return .8f; mio.Su("kazasu", 2); yield return Han("澪", "これ、持ちなさい。", "澪", "父さんのよ。……ふたが、ついてるの。"); mio.su = null; mio.akari = false; Oto("hirou", -4); him.Su("kazasu", 1); app.Chiru(new V3(him.x - .9f, 2.0f, him.z - .4f), 18, 0xffc878, 1, -.5f, 1.4f, .08f); yield return 1.2f; Oto("kieru", 9, .3f); him.hikaru = .06f; yield return .9f; Oto("tomosu", 0, .6f); him.hikaru = .30f; yield return .7f; yield return Han("灯守", "……カクセル。"); yield return .7f; yield return Han("灯守", "……灯リヲ、カクシテモ、イイノカ。"); yield return .9f; yield return Han("澪", "いいのよ。", "澪", "……父さんも、毎晩、そうしてた。"); him.su = null; yield return 1.1f;
            Oto("oonami", -7, 1); Yurasu(1.1f); umiM = -.2f; oki = M.Max(oki, 1); Kam(46.6f, 2.5f, 13.4f, 14.5f, .09f, 1.6f); Minna(44); yield return 1.2f; yield return Han("s_serious", "……来ます。", "a_cool", "かかげる時と、かくす時。……私たちが、合図する。", "k_resolve", "いっしょに、むかえに行こう！"); foreach (var y in tai) y.Su(y.e == "s" ? "nori" : "stance", 4); him.Su("kama", 3); Oto("naku", -8, 1); yield return .8f; app.Kae(new Tatakai(4), .7f); while (true) yield return null;
        }

        // ---- 夜明け ----
        void Suwaru(Yaku y)
        {
            y.iku = false; y.Su(y == S ? "nori" : "suwaru", 1); Oto("asisuna", M.R(-4, 1), .7f, M.Clamp((y.x - cx) * .12f, -.7f, .7f)); app.Chiru(new V3(y.x, .15f + ba.Taka(y.x, y.z), y.z - .2f), 7, 0x907860, .8f, 2.4f, .5f, .05f, .5f);
        }
        IEnumerator Yoake()
        {
            // 亀が、海へ帰る
            app.pg.Kyoku("ake", 0); foreach (var h in hito) if (h != him && h != kame && !tai.Contains(h)) h.Muku(kame); foreach (var y in tai) y.Muku(kame); yield return 1.8f; kame.Su("hau", 3); Yuke(kame, 42.9f, 19.2f, .78f); kame.hidari = true; yield return 2.2f; Yuke(ko, 42.95f, 15.9f, .8f); while (kame.iku) { if (kame.z > 14.6f) Kam(43.3f, 2.0f, 16.2f, 10.2f, .11f, .5f); yield return null; } kame.miru = false; waP = new V3(kame.x, 0, kame.z); wa = 0; Oto("nami", 6, .6f); app.Chiru(new V3(kame.x, .1f, kame.z), 26, 0x70e8ff, 1.8f, 2.5f, 1.2f, .07f); yield return 1.3f; ko.hidari = true; yield return Han("数えている子", "……またね。"); yield return 2.4f; Yuke(ko, 42.8f, 12.1f, 1.2f);
            // だれも、居ない
            Kam(48.6f, 2.0f, 12.9f, 10.4f, .115f, .7f); foreach (var y in tai) y.Muku(him); foreach (var h in hito) if (h != him && !tai.Contains(h) && h != ko) h.hidari = false; him.Su("kazasu", 1); yield return 2.6f; yield return Han("灯守", "……ダレモ、居ナイ。"); yield return 1.5f; yield return Han("灯守", "……ミンナ、カエッタ。"); him.su = null; yield return 1.2f; yield return Han("澪", "ええ。……みんな。"); yield return .9f; yield return Han("澪", "父さんが、言い忘れたこと。……わたしが、読むわね。"); yield return .3f; yield return Katari.Yomu("五月七日", "言い忘れた。帰ったら、言うこと。\n\n『みんな帰ったら、休め。"); yield return 1.0f; yield return Han("澪", "……『おまえもだ』。"); yield return 2.4f;
            yield return Han("灯守", "……ヤスム。"); yield return .9f; yield return Han("灯守", "……ヤスム、トハ。"); yield return .6f; mio.hidari = true; yield return 1.0f; Kam(46.9f, 1.9f, 13.0f, 11.2f, .115f, 1); yo.hidari = true; yield return .8f; yo.hidari = false; yield return .6f; yield return Han("夜回りのおじさん", "……すまん。わしも、忘れた。"); yield return 1.6f; app.Yoru(Sora.Simei, 14);
            // 腰をおろす
            Kam(47.0f, 1.45f, 12.3f, 8.6f, .115f, 1); K.Muku(him); yield return Han("k_grin", "こうするんだよ。"); Suwaru(K); Oto("dosun", 3, .7f); Yurasu(.08f); yield return 1.4f; yield return Han("a_smile", "……ふふ。"); Suwaru(A); yield return .9f; H.Kimo(3); Suwaru(H); yield return .7f; Suwaru(S); yield return .9f; yield return Han("s_relief", "……あ。砂が、まだ、あたたかいです。"); yield return .5f; mio.hidari = false; Suwaru(mio); yield return 1.2f; Kam(43.2f, 2.1f, 13.6f, 14.0f, .115f, .8f); yield return 1.0f; yield return Han("漁師", "……どっこいしょ、と。"); Suwaru(ryo); yield return .7f; foreach (var h in new[] { mago, obaa, ko, onna, ni, tu, syoki, haha }) { Suwaru(h); yield return M.R(.32f, .62f); } yield return 1.0f; yo.hidari = true; yield return .7f; yo.hidari = false; yield return .5f; Suwaru(yo); yield return 1.9f;
            Kam(49.5f, 1.7f, 13.0f, 8.8f, .11f, .8f); yield return 1.6f; him.Tome("yasumu", 0); Oto("dosun", -7, 1); Oto("asisuna", -9, .8f); Yurasu(.35f); app.Chiru(new V3(him.x, .3f, him.z - .5f), 26, 0xa08868, 2.2f, 4, .9f, .08f, .6f); yield return 2.2f; yield return Han("灯守", "……灯リ。"); yield return 1.4f; yield return Han("灯守", "……ヨシ。"); yield return .8f; app.pg.Kyoku("", 0); Oto("kieru", -7, .6f);
            for (int i = 1; i < 6; i++) { him.Tome("yasumu", i); float a = him.hikaru, b = .30f * (1 - i / 5f); for (float t = 0; t < .95f; t += app.dt) { him.hikaru = M.Lerp(a, b, M.IO(t / .95f)); yield return null; } } him.hikaru = 0; yield return 2.2f; yield return Han("澪", "……おやすみ。"); yield return 2.6f; app.pg.Kyoku("ake", 1); app.Yoru(Sora.Ake, 26); Kam(44.6f, 2.9f, 15, 16.2f, .095f, .30f); yield return 6.0f;
            // 朝
            mago.hidari = true; yield return .5f; yield return Han("孫", "……ほし、いなくなっちゃった。", "魚屋のおばあさん", "また、夜になったら、会えるよ。"); mago.hidari = false; yield return 1.2f; int n = 0; foreach (var h in new[] { haha, obaa, tu, ni, syoki, ryo, onna, yo }) { if (!h.akari) continue; h.akari = false; Oto("kieru", 4 + n++, .22f, M.Clamp((h.x - cx) * .12f, -.7f, .7f)); yield return .55f; } yield return 1.3f;
            Kam(44.7f, 1.35f, 12.9f, 8.0f, .11f, .7f); yield return 1.2f; yield return Han("町の女の人", "……おやすみなさい。"); yield return Han("夜回りのおじさん", "はは。もう、朝だぞ。"); onna.hidari = true; yield return Han("町の女の人", "いいの。"); yield return .5f; onna.hidari = false; yield return Han("町の女の人", "……ずっと、言ってみたかったの。"); yield return 1.3f;
            if (Kv(3) > 0) { Kam(43.6f, 1.6f, 12.8f, 10.0f, .11f, .9f); yield return .9f; yield return Han("町の書記", "あの。……帳面に、欄を、ひとつ足しました。", "町の書記", "『帰ってきた者』。", "h_smile", "なんにん？", "町の書記", "……数えきれなくて。"); syoki.Kimo(5); yield return .6f; yield return Han("町の書記", "亀の絵に、しました。"); yield return 1.1f; }
            if (Kv(0) > 0) { Kam(45.7f, 1.8f, 13.0f, 11.2f, .11f, .9f); yield return .6f; yield return Han("漁師", "縄を、ほどいてきた。", "澪", "……ほどけたんじゃ、なくて？", "漁師", "ほどいたんだ。"); yield return .9f; yield return Han("漁師", "……乗るか。みお丸。"); mio.hidari = true; yield return 1.1f; yield return Han("澪", "……朝ごはん、食べてからね。"); mio.hidari = false; yield return 1.0f; }
            Kam(43.5f, 1.5f, 12.4f, 9.4f, .11f, .9f); yield return .7f; yield return Han("荷運びの人", "伊集院まで、荷車が、からで出るんだが。", "荷運びの人", "……乗ってくか？"); Kam(46.5f, 1.02f, 11.6f, 6.0f, .11f, .9f); yield return .6f; yield return Han("k_warm", "……うん。"); yield return .7f; K.Tome("neru", 1); yield return Han("k_shy", "ちょっとだけ……寝てから、ね……。"); K.Tome("neru", 0); yield return 1.2f; K.Kimo(4); yield return .9f; yield return Han("h_laugh", "ねえねえ、いまのって——"); A.Tome("neru", 1); yield return Han("a_smile", "……しーっ。"); yield return 1.0f; A.Su("suwaru", 1); K.Kimo(4); yield return 1.0f; Kam(45.2f, 4.9f, 16, 17, -.04f, .32f); Oto("nami", 2, .6f); yield return 1.7f; mio.akari = false; Oto("kieru", 9, .30f, .3f); yield return 5.0f; app.Siruusu(12); app.Kae(new Maku5(2), 2.4f); while (true) yield return null;
        }

        // ---- 次の夜 ----
        const float Y0 = TouUe.Y;
        void Hajime2()
        {
            ue = new TouUe(app.se) { sin = 0 }; app.ba = ue; app.Yoru(Sora.Hosi); app.pg.Kyoku("", 0); mio = Hito_("g2", "澪", 48.9f, 19.5f); mio.kabe = false; mio.Su("suwaru", 1); him = Hito_("him", "灯守", 52.9f, 20.2f); him.kabe = false; him.sya = 1.2f; him.tomosi = 1; him.Tome("yasumu", 5); tai.Add(mio); Kam(49.9f, Y0 + 1.75f, 20.6f, 10.4f, .085f, 1); KamSugu();
        }
        IEnumerator Tugi()
        {
            yield return 1.4f; Oto("nami", -2, .5f); yield return 2.8f; mio.su = null; Oto("asiisi", 2, .3f); yield return 1.0f; yield return Iku(mio, 49.9f, 19.5f, 1.0f); mio.hidari = false; yield return .9f; Kam(49.6f, Y0 + 1.95f, 21, 10.6f, .07f, .6f);
            int n = 0; float w = 0, tt = 0; bool tuku = false, osie = false; while (true)
            {
                w += app.dt; tt += app.dt; bool o = app.te.osu || app.te.kettei; if (!tuku && tt > .35f && (o || w > (n == 0 ? 9 : 4.5f))) { tuku = true; tt = 0; w = 0; n++; mio.Su("kazasu", 2); Oto("tomosu", n == 1 ? 0 : 5, .9f); Hikaru(0xffd8a0, .10f); app.Chiru(new V3(mio.x + .5f, Y0 + 1.2f, mio.z - .2f), 10, 0xffc878, .7f, -.5f, 1.1f, .06f); }
                hi = M.Tikaku(hi, tuku ? 1 : 0, 14, app.dt); mio.hikaru = .10f * hi; if (tuku && tt > .75f && !app.te.ima) { tuku = false; tt = 0; Oto("kieru", 9, .25f); if (n == 2) break; } if (n == 0 && w > 4.6f && !osie) { osie = true; Osirase("押すと、ともる"); } yield return null;
            }
            for (float t = 0; t < .5f; t += app.dt) { hi = M.Tikaku(hi, 0, 14, app.dt); yield return null; } hi = 0; mio.hikaru = 0; mio.su = null; yield return 2.2f;
            // 沖で、ふたつ
            { float k = 200 / M.Clamp(.565f * E.VH / E.VW, 1, 1.55f), kw = E.VW > E.VH ? -.06f : -.11f, kx = 45.9f + 200 * M.Sin(kw); Kam(kx, 11.9f, 220.8f, k, .02f, 2, kw); KamSugu(); Kam(kx, 11.9f, 225.6f, k, .02f, .45f, kw); }
            mio.hidari = true; Oto("nami", -3, .4f); yield return 3.6f; hento = 0; Oto("hosi", 0, .5f, -.2f); Oto("hosi", 5, .5f, -.2f, 1.4f); yield return 5.0f;
            float tx = E.VW > E.VH ? 0 : .7f; Kam(50.3f + tx, Y0 + 1.15f, 19.8f, 6.6f, .07f); KamSugu(); Kam(51.1f + tx, Y0 + 1.15f, 19.8f, 6.6f, .07f, .5f); yield return 1.5f; mio.hidari = false; yield return 1.3f; yield return Iku(mio, 51.25f, 19.5f, .8f); yield return .5f; mio.Su("suwaru", 1); Oto("asiisi", 2, .25f); yield return 2.2f; Kam(49.9f + tx * 1.6f, Y0 + 1.9f, 20.6f, 11.5f, .07f, .22f); Oto("nami", 1, .6f); yield return 2.4f; app.Kae(new Kekka(), 2.6f); while (true) yield return null;
        }

        // ---- 絵 ----
        protected override void Tocyuu(float dt) { if (oki >= 0) oki = M.Min(2, oki + dt * .32f); wa += dt; hento += dt; }
        protected override bool Toudai { get { return false; } } protected override float Yoseru(float x, float z, float vx) { return 0; }
        protected override void KakuMono()
        {
            float t = app.t; if (kara == 0 && oki >= 0) { float u = M.Min(1, oki); Koma.Hito(Ugoki.Koma("oo", "yura", t, 1.2f), new V3(40.5f, -13 + 10.4f * M.Out(u) + .3f * M.Sin(t * .8f), 74 - 16 * M.C1(oki - 1)), .115f, false, .34f, 0, E.C(0x7888b8), 0, 1, 1, 0, 2); }
            if (kara == 1 && wa < 3) for (int i = 0; i < 3; i++) { float u = (wa - i * .45f) / 2; if (u > 0 && u < 1) Koma.Yuka(new V3(waP.x, Koma.umi + .07f, waP.z), .3f + 3.4f * u, 0x80f0ff, (1 - u) * .9f, 1.4f, 4); }
            if (kara != 2) return; Koma.Tomosu(new V3(50.4f, Y0 + 2.2f, 17.6f), 6, 0xb8c8ff, .75f * (1 - .5f * hi), .6f);
            if (hi > .01f) { var p = new V3(mio.x + .30f, Y0 + .79f, mio.z - .1f); Koma.Tomosu(p + new V3(.1f, .3f, -.5f), 11, 0xffb868, 1.5f * hi, .3f); Koma.Maru(p, 1.0f, 0xffc070, .42f * hi, 1.2f); Koma.Maru(p, .15f, 0xfff0c8, hi, 2.4f); Hikari(new V3(44, 0, 74), 15, hi * .5f, 1.5f); }
            if (hento < 3) { float a = M.C1((.5f - M.Abs(hento - .5f)) * 7) + M.C1((.5f - M.Abs(hento - 1.9f)) * 7); var q = new V3(19, 2.2f, 232); Toku(q, 15, 0xff9048, a * .34f, 1.2f); Toku(q, 5.2f, 0xffb868, a * .6f, 1.6f); Toku(q, 1.5f, 0xffe8c0, a, 4); Toku(q, .7f, 0xffffff, a, 8); Miti(q, a); }
        }
        /// <summary>遠い海の上の光。波に切られないよう、同じ向きの、手前に描く</summary>
        static void Toku(V3 q, float r, int rgb, float a, float tuyo) { const float u = .42f; Koma.Maru(Koma.me + (q - Koma.me) * u, r * u, rgb, a, tuyo); }
        /// <summary>沖の返事が、こちらへのばす光の道</summary>
        void Miti(V3 q, float a) { for (int i = 0; i < 64; i++) { float u = (i + .5f) / 64, v = u * u * .30f + u * .46f, z = M.Lerp(q.z - 6, Koma.me.z, v), k = 1 - v * .92f, y = M.Sin(i * 5.3f + app.t * 2.2f) * .6f + M.Sin(i * 2.1f - app.t * 3.4f) * .4f, h = .55f + .45f * M.Sin(i * 3.7f + app.t * 4.1f); if (h > .1f) Koma.Maru(new V3(M.Lerp(q.x, Koma.me.x, v) + y * 3.0f * k, Koma.umi + .12f, z), (1.8f + 3.2f * M.Abs(M.Sin(i * 1.9f))) * k, 0xffb060, a * h * (1 - u * .78f), 1.9f, 1, .24f * k); } }
        /// <summary>海にうつる、灯りの道</summary>
        void Hikari(V3 p, int n, float a, float r) { for (int i = 0; i < n; i++) { float u = i / (float)n; Koma.Maru(new V3(p.x + r * .5f * M.Sin(i * 2.3f + app.t * 2.6f) + (mio.x - p.x) * u * .42f, Koma.umi + .15f, p.z * (1 - u * .42f)), r * (.7f + .5f * M.Sin(i * 1.7f + app.t * 3.1f)), 0xffc070, a * (1 - u * .75f) * .7f, 1.3f, 1, r * .14f); } }
        protected override void Haikei() { Koma.umi = umi + .1f * M.Sin(app.t * .21f); Koma.nure = Koma.umi + .16f; Koma.nami = .06f; Koma.ookii = ookii; }
    }

    /// <summary>成績。声を聞いた人、落としものを返した人が、朝の浜に立つ</summary>
    public sealed class Kekka : Aruku
    {
        static readonly string[] E0 = { "g8", "g1", "g4", "g6", "g5", "g3" }, NA = { "聞いた声", "返した落としもの", "負けなかった", "しるしを一度で" }; static readonly string[] DAN = { "D", "C", "B", "A", "S" }; readonly Erabu e = new Erabu(); int dete, best, hosi, dan; bool sumi, oya; float dt_; readonly int[] kazu = new int[4], ue_ = { Kiroku.KOE, Kiroku.MONO, 4, 2 }; public override int Yasumeru { get { return 0; } }
        public override void Hajime()
        {
            app.ba = app.se; app.Teikoku(0, true); app.se.iwamiti = false; app.Yoru(Sora.Ake); ie = ieM = 0; umi = umiM = -.12f; kinsi = true; kazu[0] = ki.KoeKazu; kazu[1] = Kiroku.Kazu(ki.kaesi); kazu[2] = Math.Max(0, 4 - ki.make); kazu[3] = ki.itido * 2; hosi = ki.Hosi; dan = ki.Dan; int.TryParse(app.pg.Yomu("best") ?? "", out best); best = Math.Max(best, hosi); oya = app.pg.Yomu("oya") == "1";
            app.Siruusu(Kiroku.OWARI); app.pg.Kaku("sumi", "1"); app.pg.Kaku("best", best.ToString()); app.pg.Yobu("kekka " + dan + " " + hosi + " " + best); app.pg.Kyoku("ake", 1); for (int i = 0; i < 6; i++) { var h = Hito_(E0[i], "", 36.6f + i * .98f, 11.9f + (i & 1) * .8f); if (ki.koe[i] == 0) h.rgb = 0x50587c; else h.Su("suwaru", 1); } e.Add("owari", oya ? "地図へ" : "題の画面へ"); base.Hajime(); cx = 42.4f; cy = 2.0f; cz = 14.5f; kyo = 14; pitch = .10f;
        }
        protected override IEnumerator Hajimari()
        {
            yield return 1.0f; for (int i = 0; i < 4; i++) { dete = i + 1; dt_ = 0; for (int k = 0; k < kazu[i]; k++) { Oto("koe", k, .35f); yield return .10f; } yield return .28f; } yield return .3f; dete = 5; dt_ = 0; Oto("dosun", -2, .9f); Yurasu(.5f); Hikaru(0xfff0d0, .35f); yield return .9f; sumi = true;
        }
        protected override void Tocyuu(float dt) { dt_ += dt; cx = 42.4f + .5f * M.Sin(app.t * .12f); if (!sumi || app.Kawari) return; var te = app.te; if (e.Susumu(dt, ref te, app.pg) != null) { if (oya) app.pg.Yobu("clear"); else app.Kae(new Daimei(), 1.0f); } }
        protected override void UeMae()
        {
            bool tate = E.VW <= E.VH; float w = M.Min(E.VW - 16, 292), x = tate ? E.VW * .5f - w / 2 : E.VW - w - 22, y = tate ? 54 : 26, h = 226, a = M.C1(t * 2); E.Mado(E.Get("mado_kuro"), x, y, w, h, 11, E.C(0xffffff, a * .96f)); uint fu = E.C(0x05060f, a), si = E.C(0xf4ecff, a); E.Naka(12, x + w / 2, y + 12, "第7章　第1話　吹上浜" + (ki.kaze > 0 ? "　向かい風" : ""), E.C(0xffd8a0, a), fu); E.Hako(x + 22, y + 30, w - 44, 1, E.C(0xffd890, a * .45f));
            for (int i = 0; i < 4; i++) { float yy = y + 42 + i * 25; E.Moji(12, x + 22, yy, NA[i], si, 9999, 0, fu); int n = dete > i + 1 ? kazu[i] : dete == i + 1 ? Math.Min(kazu[i], (int)(dt_ / .10f) + 1) : 0; for (int k = 0; k < ue_[i]; k++) { float px = x + 140 + k * 15, r = k < n ? 1 : 0; E.D(E.Get("tuki0"), px, yy + 6, E.C(0xffffff, a * .8f)); if (r > 0) { E.D(E.Get("hikari8"), px, yy + 6, E.C(0xffd070, a), 1); E.D(E.Get("tuki1"), px, yy + 6, E.C(0xffffff, a)); } } }
            float by = y + 146; E.Hako(x + 22, by, w - 44, 1, E.C(0xffd890, a * .45f)); int j = (int)(ki.jikan / 60); E.Moji(12, x + 22, by + 12, "かかった時間　" + (j >= 60 ? j / 60 + "時間" : "") + j % 60 + "分", E.C(0xb8c4e8, a), 9999, 0, fu); E.Moji(12, x + 22, by + 32, "いちばん良い成績　" + DAN[best >= 18 ? 4 : best >= 14 ? 3 : best >= 10 ? 2 : best >= 6 ? 1 : 0], E.C(0xb8c4e8, a), 9999, 0, fu); E.Moji(12, x + 22, by + 52, "光　" + (dete >= 5 ? hosi.ToString() : "") + "／20", E.C(0xffe8b8, a), 9999, 0, fu);
            if (dete >= 5) { float k = M.C1(dt_ / .16f), sc = 2.4f - 1.4f * k; E.X(E.Get("dan" + dan), x + w - 52, by + 40, sc, sc, -.06f, E.C(0xffffff, k)); } if (sumi) { e.Yoko(x + w / 2, y + h + 12, 150, 30); e.Kaku(M.C1((dt_ - .9f) * 3)); }
        }
        protected override bool Toudai { get { return false; } }
    }
}
