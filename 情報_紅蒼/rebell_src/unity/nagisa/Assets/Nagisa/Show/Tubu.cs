// 光の粒、かけら、輪、花びら。どれも短い命
using System;

namespace Nagisa
{
    public static class Iro
    {
        // 1〜5 = 星砂・ハイビスカス・ヤドカリ・アダン・タカラガイ、6 と 7 = 殻（真珠）、8 = 鉄の輪
        public static readonly int[] AKA = { 0xffffff, 0xffe97c, 0xff8a78, 0x8ad0ff, 0xffc070, 0xd0a0ff, 0xe0eefb, 0xe0eefb, 0xff9ad4 }, NAKA = { 0xffffff, 0xeeab24, 0xea3c40, 0x3f92ea, 0xf08420, 0x9556d8, 0x9dc4ea, 0x9dc4ea, 0xe034a0 };
        public static readonly string[] NA = { "", "星砂", "ハイビスカス", "ヤドカリ", "アダン", "タカラガイ" }; public const int UMI = 0x58d9b8, TUKI = 0xffe9a0;
    }

    public sealed class Tubu
    {
        struct P { public Sp[] f; public float x, y, vx, vy, g, dr, t, life, yure; public uint c; public int add; public bool maru, usu; }
        readonly P[] p = new P[700]; int n; readonly Sp[] kira, wa, kake, kem, ha, dot;
        struct H { public float x, y, r, t, life; public int c; public float a; } readonly H[] h = new H[80]; int hn;
        public Tubu() { kira = E.Retu("kira", 5); wa = E.Retu("wa", 6); kake = E.Retu("kakera", 8); kem = E.Retu("kemuri", 5); ha = E.Retu("ha", 4); dot = new[] { E.Get("hikari8") }; }
        void Add(P q) { if (n < p.Length) p[n++] = q; }
        /// <summary>まわりを照らす光（背景の明るさへ足す）</summary>
        public void Hikari(float x, float y, float r, int c, float life, float a = 1) { if (hn < h.Length) h[hn++] = new H { x = x, y = y, r = r, c = c, life = life, a = a }; }
        /// <summary>物が消える</summary>
        public void Hajike(float x, float y, int k, float tuyo = 1)
        {
            uint c = E.C(Iro.AKA[k]); Wa(x, y, c, .26f); for (int i = 0; i < 9; i++) { float a = M.R() * 6.28f, v = M.R(50, 150) * tuyo; if ((i & 1) == 0) Tama(x + M.Cos(a) * 6, y + M.Sin(a) * 5, M.Cos(a) * v, M.Sin(a) * v - 30, 240, Iro.NAKA[k], M.R(.25f, .5f)); else Kirari(x, y, c, 8, v * .6f); }
            if (k == 2) for (int i = 0; i < 4; i++) Hana(x, y, 70); Hikari(x, y, 1.0f, Iro.NAKA[k], .34f, .9f);
        }
        /// <summary>殻がわれる</summary>
        public void Kara(float x, float y, int kazu, float tuyo = 1) { for (int i = 0; i < kazu; i++) { float a = M.R(-2.9f, -.2f), v = M.R(60, 190) * tuyo; Add(new P { f = new[] { kake[M.Ri(8)], kake[M.Ri(8)] }, x = x + M.Cos(a) * 10, y = y + M.Sin(a) * 9, vx = M.Cos(a) * v, vy = M.Sin(a) * v, g = 420, dr = .8f, life = M.R(.4f, .75f), c = E.SIRO, maru = true }); } }
        public void Hibana(float x, float y, int kazu = 10) { for (int i = 0; i < kazu; i++) { float a = -M.PI * M.R(), v = M.R(70, 200); Add(new P { f = kira, x = x, y = y, vx = M.Cos(a) * v, vy = M.Sin(a) * v, g = 380, dr = 1, life = M.R(.25f, .5f), c = E.C(i % 3 == 0 ? 0xffffff : i % 3 == 1 ? 0xffc87c : 0xff6cc0), add = 220 }); } }
        public void Kirari(float x, float y, uint c, float hiro = 0, float v = 0) { float a = M.R() * 6.28f; Add(new P { f = kira, x = x + M.R(-hiro, hiro), y = y + M.R(-hiro, hiro), vx = M.Cos(a) * v, vy = M.Sin(a) * v, dr = 3, life = M.R(.3f, .55f), c = c, add = 220 }); }
        public void Wa(float x, float y, uint c, float life = .3f) { Add(new P { f = wa, x = x, y = y, life = life, c = c, add = 120 }); }
        public void Kemuri(float x, float y, float vx = 0) { Add(new P { f = kem, x = x, y = y, vx = vx, vy = -12, dr = 2, life = .42f, c = E.C(0xffffff, .7f), usu = true }); }
        public void Tama(float x, float y, float vx, float vy, float g, int c, float life) { Add(new P { f = dot, x = x, y = y, vx = vx, vy = vy, g = g, dr = 1.4f, life = life, c = E.C(c, .9f), add = 255, usu = true }); }
        public void Hana(float x, float y, float v = 12) { float a = M.R() * 6.28f; Add(new P { f = ha, x = x, y = y, vx = M.Cos(a) * v, vy = M.Sin(a) * v - v * .3f, g = v > 20 ? 130 : 8, dr = 1.2f, life = v > 20 ? M.R(.5f, .9f) : M.R(4, 7), c = E.SIRO, yure = v > 20 ? 0 : 8, maru = true }); }
        /// <summary>しぶき</summary>
        public void Sibuki(float x, float y, int kazu = 6) { for (int i = 0; i < kazu; i++) Tama(x + M.R(-4, 4), y, M.R(-40, 40), M.R(-80, -25), 260, 0xa2f7e8, M.R(.25f, .5f)); }

        public void Susumu(float dt)
        {
            for (int i = 0; i < n; i++) { p[i].t += dt; if (p[i].t >= p[i].life) { p[i] = p[--n]; i--; continue; } p[i].vy += p[i].g * dt; float k = M.Exp(-p[i].dr * dt); p[i].vx *= k; if (p[i].g <= 0) p[i].vy *= k; p[i].x += p[i].vx * dt; p[i].y += p[i].vy * dt; }
            for (int i = 0; i < hn; i++) { h[i].t += dt; if (h[i].t >= h[i].life) { h[i] = h[--hn]; i--; } }
        }
        public void Kaku()
        {
            for (int i = 0; i < n; i++) { var q = p[i]; float k = q.t / q.life; int f = q.maru ? (int)(q.t * 11) % q.f.Length : Math.Min(q.f.Length - 1, (int)(k * q.f.Length)); uint c = q.usu ? E.A(q.c, 1 - k) : q.maru && k > .7f && ((int)(q.t * 40) & 1) == 0 ? 0 : q.c; E.D(q.f[f], q.x + (q.yure > 0 ? M.Sin(q.t * 2.4f) * q.yure : 0), q.y, c, q.add); }
            for (int i = 0; i < hn; i++) { float k = h[i].t / h[i].life; Akari(E.hikari, h[i].x, h[i].y, h[i].r * 64, E.C(h[i].c, h[i].a * (1 - k) * (1 - k))); }
        }
        /// <summary>丸い明かり</summary>
        public static void Akari(Kami k, float x, float y, float r, uint c) { var s = E.Get(r > 40 ? "hikari64" : r > 20 ? "hikari32" : "hikari16"); float z = r / (s.w * .5f); E.X(k, s, x, y, z, z, 0, c, 255); }
        /// <summary>光の筋。(x0, y0) から (x1, y1) へ、さきが広がる</summary>
        public static void Suji(float x0, float y0, float x1, float y1, float hiro, int c, float a) { float ex = x1 - x0, ey = y1 - y0, l = M.Sqrt(ex * ex + ey * ey); if (l < 1 || a <= 0) return; float nx = -ey / l, ny = ex / l; for (int i = -7; i <= 7; i++) { float q = i / 7f, b = a * (1 - q * q * .8f) * .11f, X = x1 + nx * q * hiro, Y = y1 + ny * q * hiro; E.Sen(E.fg, x0, y0, X, Y, hiro / 5f, E.C(c, b), 255); E.Sen(E.hikari, x0, y0, X, Y, hiro / 3.4f, E.C(c, b * .8f), 255); } }
    }
}
