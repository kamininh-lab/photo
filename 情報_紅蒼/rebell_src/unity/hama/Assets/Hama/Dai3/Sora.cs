// 空の色。場面ごとの「夜」を決めておき、時間をかけて移りかわらせる
using System;

namespace Hama
{
    public sealed class Sora
    {
        //   tuki 月の向きと、絵の高さのちぢめ方　tukiC 月の光　yami 上からの明かり　tuti 下からの照りかえし　kiri 霧　kiriC 月のかさ　sora 空の三段　hosi 星・天の川・雲・月　yako 光る海
        public float[] tuki, tukiC, yami, tuti, kiri, kiriC, sora, hosi, yako; public float ros, afu = 1;
        static float[] F(params float[] v) { return v; }
        /// <summary>帝国の灯りと、紅い月の夜（はじめの色合い）</summary>
        public static readonly Sora Akari = new Sora { tuki = F(-.17f, .52f, .84f, .165f), tukiC = F(.50f, .27f, .33f, 0), yami = F(.070f, .098f, .250f, 0), tuti = F(.045f, .038f, .075f, 0), kiri = F(.010f, 16, .05f, .75f), kiriC = F(.62f, .15f, .11f, 0), sora = F(.105f, .050f, .120f, .10f, .026f, .038f, .130f, .36f, .006f, .012f, .045f, 0), hosi = F(0, 0, 1, 1), yako = F(.05f, .55f, .75f, 0), ros = 1 };
        /// <summary>灯りの消えた夜。星が見える</summary>
        public static readonly Sora Kurai = new Sora { tuki = F(-.17f, .50f, .85f, .125f), tukiC = F(.44f, .29f, .46f, 0), yami = F(.100f, .150f, .370f, 0), tuti = F(.040f, .050f, .115f, 0), kiri = F(.009f, 18, .05f, .7f), kiriC = F(.46f, .105f, .10f, 0), sora = F(.062f, .050f, .140f, .09f, .020f, .040f, .135f, .36f, .005f, .013f, .052f, 0), hosi = F(1, 1, .35f, 1), yako = F(.05f, .55f, .75f, 0), ros = 1.22f };
        /// <summary>海が青く光る夜</summary>
        public static readonly Sora Hikaru = new Sora { tuki = F(-.17f, .46f, .87f, .08f), tukiC = F(.34f, .29f, .48f, 0), yami = F(.085f, .165f, .360f, 0), tuti = F(.045f, .140f, .200f, 0), kiri = F(.009f, 18, .05f, .7f), kiriC = F(.20f, .060f, .100f, 0), sora = F(.045f, .085f, .170f, .08f, .018f, .045f, .140f, .36f, .005f, .013f, .052f, 0), hosi = F(1, 1, .3f, 1), yako = F(.05f, .62f, .82f, 1), ros = 1.15f, afu = .85f };
        /// <summary>夜明け。うしろの山から明るくなり、西の海に、地球の影（暗い青の帯）が沈んでいく。その上は桃色の帯</summary>
        public static readonly Sora Ake = new Sora { tuki = F(-.20f, .55f, -.60f, .05f), tukiC = F(.82f, .55f, .45f, 0), yami = F(.290f, .330f, .500f, 0), tuti = F(.160f, .130f, .150f, 0), kiri = F(.010f, 18, .05f, .8f), kiriC = F(.05f, .02f, .03f, 0), sora = F(.130f, .190f, .360f, .085f, .620f, .340f, .400f, .24f, .170f, .300f, .560f, 0), hosi = F(-1, 0, .55f, 0), yako = F(.05f, .55f, .75f, 0), ros = .95f, afu = .38f };
        /// <summary>夜明けのはじまり。まだ暗い</summary>
        public static readonly Sora Simei = new Sora { tuki = F(-.17f, .42f, .88f, .02f), tukiC = F(.34f, .30f, .44f, 0), yami = F(.160f, .210f, .420f, 0), tuti = F(.070f, .080f, .130f, 0), kiri = F(.009f, 18, .05f, .75f), kiriC = F(.20f, .05f, .06f, 0), sora = F(.095f, .125f, .270f, .12f, .190f, .150f, .300f, .34f, .050f, .090f, .230f, 0), hosi = F(.25f, .1f, .45f, .75f), yako = F(.05f, .55f, .75f, .35f), ros = 1.05f };
        /// <summary>月のない、星だけの夜（結び）</summary>
        public static readonly Sora Hosi = new Sora { tuki = F(-.17f, .50f, .85f, .02f), tukiC = F(.24f, .30f, .54f, 0), yami = F(.080f, .135f, .340f, 0), tuti = F(.040f, .055f, .115f, 0), kiri = F(.009f, 18, .05f, .7f), kiriC = F(.020f, .022f, .050f, 0), sora = F(.040f, .066f, .160f, .09f, .013f, .034f, .125f, .36f, .004f, .012f, .050f, 0), hosi = F(1.2f, 1.25f, .2f, 0), yako = F(.05f, .55f, .75f, .10f), ros = 1.25f };
        /// <summary>塔の中</summary>
        public static readonly Sora Naka = new Sora { tuki = F(-.30f, .62f, .72f, .165f), tukiC = F(.42f, .36f, .62f, 0), yami = F(.085f, .085f, .150f, 0), tuti = F(.060f, .045f, .055f, 0), kiri = F(.000f, 40, .05f, .5f), kiriC = F(.46f, .105f, .10f, 0), sora = F(.045f, .040f, .120f, .09f, .018f, .034f, .120f, .36f, .005f, .012f, .050f, 0), hosi = F(1, 1, .3f, 0), yako = F(.05f, .55f, .75f, 0), ros = 1.15f };

        static float[] L(float[] a, float[] b, float t) { var o = new float[a.Length]; for (int i = 0; i < o.Length; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; }
        public static Sora Lerp(Sora a, Sora b, float t) { if (t <= 0) return a; if (t >= 1) return b; return new Sora { tuki = L(a.tuki, b.tuki, t), tukiC = L(a.tukiC, b.tukiC, t), yami = L(a.yami, b.yami, t), tuti = L(a.tuti, b.tuti, t), kiri = L(a.kiri, b.kiri, t), kiriC = L(a.kiriC, b.kiriC, t), sora = L(a.sora, b.sora, t), hosi = L(a.hosi, b.hosi, t), yako = L(a.yako, b.yako, t), ros = a.ros + (b.ros - a.ros) * t, afu = a.afu + (b.afu - a.afu) * t }; }
        public void Ateru() { Koma.tuki = tuki; Koma.tukiC = tukiC; Koma.yami = yami; Koma.tuti = new[] { tuti[0], tuti[1], tuti[2], Koma.tuti[3] }; Koma.kiri = kiri; Koma.kiriC = kiriC; Koma.sora = sora; Koma.hosi = hosi; Koma.yako = yako; Koma.rosyutu = ros; Koma.afure = afu; }
    }
}
