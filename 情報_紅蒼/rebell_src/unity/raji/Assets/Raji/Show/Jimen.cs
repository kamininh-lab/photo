// けずれる地面の絵。遊びの地面（Ban.M）から、点を一つずつ組み立てる。変わった所だけを描き直す
using System;

namespace Raji
{
    public static class Jimen
    {
        const int W = Ban.W, H = Ban.H; public static readonly byte[] P = new byte[W * H * 4]; public static bool kawatta = true;
        static byte[] iro, moyo; static int yawa, kata, ue0, ue1, ue2; static bool kusa; static byte[] M;      // yawa・kata = やわらかい物と かたい物の模様、ue = 上のふちの色
        static readonly int[] B4 = { 0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5 };
        public static void Load(byte[] b) { iro = b; moyo = b; }
        /// <summary>場所ごとの、地面の見た目</summary>
        public static void Hajime(string ba, byte[] m)
        {
            M = m; kusa = false; switch (ba)
            {
                case "tukue": yawa = 0; kata = 1; ue0 = 0xf8dca8; ue1 = 0xd8a870; ue2 = 0xb07c50; break;
                case "niwa": yawa = 2; kata = 3; ue0 = 0xc4ec78; ue1 = 0x6cbc50; ue2 = 0x3c8848; kusa = true; break;
                case "yuge": yawa = 7; kata = 3; ue0 = 0xf4f8f8; ue1 = 0xb8c4d0; ue2 = 0x8c98b0; break;
                case "hama": yawa = 4; kata = 5; ue0 = 0xfffbe4; ue1 = 0xf8e8b8; ue2 = 0xe4c88c; break;
                case "taki": yawa = 6; kata = 5; ue0 = 0xe8f8a8; ue1 = 0xa4cc68; ue2 = 0x6c9c50; break;
                default: yawa = 0; kata = 8; ue0 = 0xdcecfc; ue1 = 0x8cacdc; ue2 = 0x4c6ca8; break;
            }
            Nuru(0, 0, W, H);
        }
        static bool A(int x, int y) { return x < 0 || x >= W || y >= H || y >= 0 && M[y * W + x] != 0; }
        static void Ten(int o, int c, float k = 1) { P[o] = (byte)((c >> 16 & 255) * k); P[o + 1] = (byte)((c >> 8 & 255) * k); P[o + 2] = (byte)((c & 255) * k); P[o + 3] = 255; }
        /// <summary>変わった所を描き直す（ふちと、下の陰のぶんも）</summary>
        public static void Naosu(byte[] m, int x, int y, int w, int h) { M = m; Nuru(x - 5, y - 5, w + 10, h + 36); }
        static void Nuru(int x0, int y0, int w, int h)
        {
            kawatta = true; int x1 = Math.Min(W, x0 + w), y1 = Math.Min(H, y0 + h); x0 = Math.Max(0, x0); y0 = Math.Max(0, y0);
            for (int x = x0; x < x1; x++)
            {
                int d = 0; while (d < 40 && y0 - 1 - d >= 0 && M[(y0 - 1 - d) * W + x] != 0) d++; if (y0 - 1 - d < 0) d = 40;      // d = 上のふちからの深さ
                for (int y = y0; y < y1; y++)
                {
                    int i = y * W + x, o = i * 4, v = M[i]; if (v == 0) { d = 0; bool k = y > 3 && x > 2 && M[(y - 3) * W + x - 2] != 0; P[o] = 12; P[o + 1] = 10; P[o + 2] = 34; P[o + 3] = (byte)(k ? 88 : 0); continue; }
                    if (v == 3) { bool u = !A(x, y - 1); bool t = !A(x - 1, y) || !A(x + 1, y); Ten(o, u ? 0xffe4a4 : t ? 0x5c3424 : 0xb87c44); d++; continue; }
                    bool hi = !A(x - 1, y), mi = !A(x + 1, y), si = !A(x, y + 1); int n = v == 1 ? yawa : v == 2 ? kata : 9, mx = (v == 5 ? 63 - (x & 63) : x & 63), q = moyo[768 + n * 4096 + (y & 63) * 64 + mx], c = iro[q * 3] << 16 | iro[q * 3 + 1] << 8 | iro[q * 3 + 2];
                    int jag = kusa && v == 1 || kusa && d < 1 ? (x * 7 + x / 3 * 5) % 4 : 0; float f = 1 - .36f * Math.Min(d, 34) / 34f; f = ((float)Math.Floor(f * 14 + (B4[(y & 3) * 4 + (x & 3)] + .5f) / 16f)) / 14f;
                    if (d == 0) Ten(o, ue0); else if (d == 1 || kusa && v == 1 && d < 3 + jag) Ten(o, d > 2 ? ue2 : ue1); else if (hi || mi || si) Ten(o, 0x1c1630); else if (d == 2) Ten(o, ue2); else if (!A(x, y + 2)) Ten(o, c, f * .66f); else if (!A(x - 2, y)) Ten(o, c, Math.Min(1, f * 1.14f)); else Ten(o, c, f); d++;
                }
            }
        }
    }
}
