// 面 10 こ。ji = 地面（あとの物が上ぬり。0 で くりぬく）、de = 出口の箱（x, y, 向き）、goal = とどけ先、te = 星の役の数、yaku = くだく・ほる・のぼる・とまる・はし・かさ・ふえ
using System;

namespace Raji
{
    public sealed class Ji_ { public int v; public int[] q; public Ji_(int v, params int[] q) { this.v = v; this.q = q; } }      // q が 4 つなら四角（x, y, 幅, 高さ）、それより多ければ多角形
    public sealed class Men
    {
        public int no, aida, hituyou, te, kazu = 12; public string na, ba, setu, setu2; public int[] de, goal, yaku; public Ji_[] ji; static readonly Ba[] NASI = new Ba[0]; public Ba[] mizu = NASI, yuge = NASI, nagare = NASI, kasatate = NASI; public Sio sio; byte[] moto;
        public byte[] Jimen() { if (moto == null) { moto = new byte[Ban.W * Ban.H]; foreach (var e in ji) Nuru(moto, (byte)e.v, e.q); } return moto; }
        static void Nuru(byte[] M, byte v, int[] q)
        {
            const int W = Ban.W, H = Ban.H; if (q.Length == 4) { for (int y = Math.Max(0, q[1]); y < Math.Min(H, q[1] + q[3]); y++) for (int x = Math.Max(0, q[0]); x < Math.Min(W, q[0] + q[2]); x++) M[y * W + x] = v; return; }
            int n = q.Length / 2; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { bool c = false; for (int i = 0, j = n - 1; i < n; j = i++) { double xi = q[i * 2], yi = q[i * 2 + 1], xj = q[j * 2], yj = q[j * 2 + 1]; if (yi > y + .5 != yj > y + .5 && x + .5 < (xj - xi) * (y + .5 - yi) / (yj - yi) + xi) c = !c; } if (c) M[y * W + x] = v; }
        }

        public static readonly Men[] ZEN = {
            new Men { no = 1, na = "つくえの 上", ba = "tukue", setu = "「くだく」は、前の かべを くずして 進む 役。", setu2 = "道を あけるのは、一台で いい。あとの みんなが、そこを 通る。", de = new[] { 70,150,1 }, aida = 40, goal = new[] { 570,200 }, hituyou = 8, te = 2, yaku = new[] { 2,0,0,0,0,0,0 },
                ji = new[] { new Ji_(2, 0,200,640,64), new Ji_(1, 250,148,52,52), new Ji_(1, 396,132,40,68) } },
            new Men { no = 2, na = "つくえと つくえ", ba = "tukue", setu = "「はし」は、前へ ななめに 板を かける 役。", setu2 = "「とまる」は、うしろの 車を とめる。もう一度 わたすと、また 走りだす。", de = new[] { 60,100,1 }, aida = 40, goal = new[] { 580,150 }, hituyou = 8, te = 2, yaku = new[] { 0,0,0,1,2,0,0 },
                ji = new[] { new Ji_(2, 0,150,300,14), new Ji_(2, 24,164,20,100), new Ji_(2, 256,164,20,100), new Ji_(2, 346,150,294,14), new Ji_(2, 366,164,20,100), new Ji_(2, 596,164,20,100), new Ji_(2, 0,256,640,8) } },
            new Men { no = 3, na = "もぐらの にわ", ba = "niwa", setu = "「ほる」は、まっすぐ 下へ ほる 役。", setu2 = "石は、ほれない。やわらかい 土の 上で、わたそう。", de = new[] { 60,60,1 }, aida = 40, goal = new[] { 596,232 }, hituyou = 8, te = 2, yaku = new[] { 0,3,0,1,0,0,0 },
                ji = new[] { new Ji_(1, 0,102,640,162), new Ji_(0, 20,128,600,40), new Ji_(0, 20,192,600,40), new Ji_(2, 0,232,640,32), new Ji_(2, 286,112,30,80), new Ji_(2, 400,168,26,64), new Ji_(2, 0,102,20,162), new Ji_(2, 620,102,20,162), new Ji_(2, 120,102,70,16), new Ji_(2, 330,168,70,12) } },
            new Men { no = 4, na = "石がきの むこう", ba = "niwa", setu = "「のぼる」は、かべを のぼれる 役。", setu2 = "やじるしの かべは、やじるしの 向きにしか くずせない。", de = new[] { 60,150,1 }, aida = 36, goal = new[] { 590,206 }, hituyou = 8, te = 4, yaku = new[] { 1,0,2,1,0,0,0 },
                ji = new[] { new Ji_(1, 0,206,640,58), new Ji_(4, 300,142,48,64), new Ji_(2, 0,236,640,28) } },
            new Men { no = 5, na = "ゆけむりの ろじ", ba = "yuge", setu = "「かさ」を 持つと、ふわりと 落ちて、湯けむりに のれる。", setu2 = "左の 道の さきに、かさたてが ある。取りに 行かせて みよう。", de = new[] { 230,170,1 }, aida = 36, goal = new[] { 596,112 }, hituyou = 8, te = 3, yaku = new[] { 1,0,0,1,1,1,0 },
                ji = new[] { new Ji_(2, 0,222,640,42), new Ji_(2, 0,200,134,64), new Ji_(0, 134,222,38,26), new Ji_(1, 78,152,36,48), new Ji_(2, 372,112,268,110) }, mizu = new[] { new Ba(134, 230, 38, 18) }, yuge = new[] { new Ba(336, 98, 36, 124) }, kasatate = new[] { new Ba(24, 188, 8, 14) } },
            new Men { no = 6, na = "やねの ふえ", ba = "yuge", setu = "「ふえ」は、みんなの 向きを いっせいに 変える。", setu2 = "はしが できる まで、時間を かせごう。", de = new[] { 140,110,1 }, aida = 20, goal = new[] { 592,160 }, hituyou = 8, te = 3, yaku = new[] { 0,0,0,0,2,0,3 },
                ji = new[] { new Ji_(2, 62,160,380,30), new Ji_(2, 488,160,152,30), new Ji_(2, 90,190,324,74), new Ji_(2, 512,190,128,74) }, mizu = new[] { new Ba(0, 236, 90, 28), new Ba(414, 236, 98, 28) } },
            new Men { no = 7, na = "しおの みち", ba = "hama", setu = "潮は、みちて、ひいて を くりかえす。", setu2 = "砂の 道が 出るのを 待ってから、みんなを 放そう。", de = new[] { 130,120,1 }, aida = 24, goal = new[] { 600,176 }, hituyou = 9, te = 2, yaku = new[] { 1,0,0,1,0,0,0 },
                ji = new[] { new Ji_(1, 0,176,190,176,232,212,478,212,520,176,640,176,640,264,0,264), new Ji_(2, 0,240,640,24), new Ji_(2, 66,130,24,50), new Ji_(1, 336,176,30,36) }, sio = new Sio { x = 180, w = 340, hi = 194, lo = 236, ue = 600, sita = 1240, utu = 160 } },
            new Men { no = 8, na = "そうめんながし", ba = "taki", setu = "水の ながれに のった 車は、自分では 止まれない。", setu2 = "どこで 下へ おろすか。走りだす 前に、見て おこう。", de = new[] { 60,50,1 }, aida = 60, goal = new[] { 600,222 }, hituyou = 9, te = 4, yaku = new[] { 0,2,0,1,1,0,0 },
                ji = new[] { new Ji_(1, 30,84,450,6), new Ji_(1, 110,152,360,6), new Ji_(2, 300,222,150,42), new Ji_(2, 492,222,148,42), new Ji_(2, 300,176,16,46), new Ji_(2, 22,62,8,30) }, mizu = new[] { new Ba(0, 236, 300, 28), new Ba(450, 236, 42, 28) }, nagare = new[] { new Ba(40, 78, 440, 8, 1), new Ba(110, 146, 360, 8, -1) } },
            new Men { no = 9, na = "かさと ふえ", ba = "yuge", setu = "高い 所から そのまま 落ちると、ひっくり返る。", setu2 = "みんなに かさを 取らせて、下へ。向きは ふえで。", de = new[] { 150,40,1 }, aida = 20, goal = new[] { 596,122 }, hituyou = 10, te = 2, yaku = new[] { 0,0,0,0,2,0,2 },
                ji = new[] { new Ji_(2, 0,82,318,20), new Ji_(2, 0,102,30,162), new Ji_(2, 0,236,640,28), new Ji_(2, 396,210,20,26), new Ji_(2, 506,122,134,114) }, yuge = new[] { new Ba(470, 108, 36, 128) }, kasatate = new[] { new Ba(20, 70, 8, 14) } },
            new Men { no = 10, na = "さいごの ねじ", ba = "kura", setu = "いままでの 役を、ぜんぶ つかう。", setu2 = "いそがなくて いい。時は、止めて 考えられる。", de = new[] { 56,30,1 }, aida = 30, goal = new[] { 604,206 }, hituyou = 10, te = 5, yaku = new[] { 2,2,0,2,3,0,1 },
                ji = new[] { new Ji_(2, 0,70,292,14), new Ji_(1, 130,70,50,14), new Ji_(2, 0,138,384,14), new Ji_(4, 236,84,44,54), new Ji_(2, 358,118,12,20), new Ji_(2, 0,206,470,58), new Ji_(2, 512,206,128,58) }, mizu = new[] { new Ba(470, 234, 42, 30) } },
        };
        /// <summary>お手本の手。（こま, 役, 番号）のくり返し。どれも 12 台ぜんぶ・星三つ</summary>
        public static readonly int[][] MIHON = {
            new[] { 245, 0, 1, 681, 0, 1 },
            new[] { 557, 4, 1, 557, 3, 2, 842, 3, 2 },
            new[] { 630, 1, 1, 967, 1, 1 },
            new[] { 167, 2, 1, 203, 2, 2, 1026, 3, 1, 1026, 0, 2, 1360, 3, 1 },
            new[] { 757, 4, 1, 757, 3, 2, 757, 0, 1, 1042, 3, 2 },
            new[] { 681, 4, 1, 681, 6, 0, 922, 6, 0 },
            new[] { 177, 3, 1, 690, 3, 1, 710, 0, 1 },
            new[] { 457, 1, 1, 552, 1, 1, 1039, 4, 1, 1039, 3, 2, 1324, 3, 2 },
            new[] { 300, 6, 0, 1441, 4, 12 },
            new[] { 277, 1, 2, 577, 0, 1, 1627, 4, 3, 2174, 4, 3, 2174, 3, 10, 2459, 3, 10 },
        };
    }
}
