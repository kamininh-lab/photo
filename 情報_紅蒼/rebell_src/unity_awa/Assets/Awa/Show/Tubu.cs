// 光の粒、かけら、輪。どれも短い命
using System;

namespace Awa
{
    public static class Iro5
    {
        // 0 は使わない。1〜5 = 紅・藍・黄・緑・紫、6 = 泥で染まった黒、7 と 8 は品物、9 = 封じ具の鉄
        public static readonly int[] AKA = { 0xffffff, 0xff6a62, 0x62b6ff, 0xffd552, 0x78d765, 0xd288fa, 0x8a87b4, 0xffe27a, 0xe4b878, 0xc4acd2 }, NAKA = { 0xffffff, 0xea3f4e, 0x3d8cf0, 0xf7b52a, 0x3cb556, 0xb25ce6, 0x5a5690, 0xffd070, 0xb57d45, 0xe034a0 }, KURA = { 0x8088a0, 0x8e1540, 0x1f3d9a, 0xb25a14, 0x146149, 0x5f2699, 0x14122a, 0x8a5a14, 0x5e2f1f, 0x261e4e }, USUI = { 0xffffff, 0xffd3b8, 0xdcf7ff, 0xfffbd6, 0xeaffcf, 0xfbe6ff, 0xd6d8ea, 0xfffbd6, 0xffe9c8, 0xffb4e0 };
        public static readonly string[] NA = { "", "花", "波", "星", "葉", "月", "泥" };
    }

    public sealed class Tubu
    {
        struct P { public Sp[] f; public float x, y, vx, vy, g, dr, t, life, yure; public uint c; public int add; public bool maru, usu; }
        P[] p = new P[700]; int n; Sp[] kira, wa, kake, kem, ha, dot; Sp h8, h16, h32, h64;
        struct H { public float x, y, r, t, life; public int c; public float a; } H[] h = new H[80]; int hn;
        public Tubu() { kira = E.Retu("kira", 5); wa = E.Retu("wa", 6); kake = E.Retu("kakera", 8); kem = E.Retu("kemuri", 5); ha = E.Retu("ha", 4); h8 = E.Get("hikari8"); h16 = E.Get("hikari16"); h32 = E.Get("hikari32"); h64 = E.Get("hikari64"); dot = new[] { h8 }; }
        public void Kesu() { n = hn = 0; }
        void Add(P q) { if (n < p.Length) p[n++] = q; }
        /// <summary>まわりを照らす光（背景の明るさへ足す）</summary>
        public void Hikari(float x, float y, float r, int c, float life, float a = 1) { if (hn < h.Length) h[hn++] = new H { x = x, y = y, r = r, c = c, life = life, a = a }; }

        /// <summary>泡がはじける</summary>
        public void Hajike(float x, float y, int iro, float tuyo = 1)
        {
            uint c = E.C(Iro5.AKA[iro]), u = E.C(Iro5.USUI[iro]); Add(new P { f = wa, x = x, y = y, life = .26f, c = u, add = 90 });
            for (int i = 0; i < 7; i++) { float a = M.R() * 6.28f, v = M.R(50, 150) * tuyo; Add(new P { f = new[] { kake[M.Ri(8)], kake[M.Ri(8)] }, x = x + M.Cos(a) * 7, y = y + M.Sin(a) * 7, vx = M.Cos(a) * v, vy = M.Sin(a) * v - 30, g = 330, dr = 1.2f, life = M.R(.30f, .55f), c = i % 2 == 0 ? E.SIRO : u, maru = true }); }
            for (int i = 0; i < 4; i++) { float a = M.R() * 6.28f, v = M.R(20, 80); Add(new P { f = kira, x = x + M.Cos(a) * 9, y = y + M.Sin(a) * 9, vx = M.Cos(a) * v, vy = M.Sin(a) * v, dr = 3, life = M.R(.28f, .5f), c = c, add = 200 }); }
            Hikari(x, y, 1.1f, Iro5.NAKA[iro], .34f, .9f);
        }
        /// <summary>泥のしぶき</summary>
        public void Doro(float x, float y, int n = 9) { for (int i = 0; i < n; i++) { float a = M.R() * 6.28f, v = M.R(40, 130); Tama(x + M.Cos(a) * 6, y + M.Sin(a) * 6, M.Cos(a) * v, M.Sin(a) * v - 40, 420, 0x5a5690, M.R(.25f, .5f)); Add(new P { f = new[] { h8 }, x = x + M.Cos(a) * 5, y = y + M.Sin(a) * 5, vx = M.Cos(a) * v * .8f, vy = M.Sin(a) * v * .8f - 30, g = 420, dr = 1, life = M.R(.3f, .5f), c = E.C(0x14122a), usu = true }); } }
        /// <summary>鉄がぶつかって出る火花</summary>
        public void Hibana(float x, float y, int n = 12) { for (int i = 0; i < n; i++) { float a = -M.PI * M.R(), v = M.R(70, 230); Add(new P { f = kira, x = x, y = y, vx = M.Cos(a) * v, vy = M.Sin(a) * v, g = 380, dr = 1, life = M.R(.25f, .6f), c = E.C(i % 3 == 0 ? 0xffffff : i % 3 == 1 ? 0xffc87c : 0xff6cc0), add = 220 }); } Hikari(x, y, .9f, 0xffb060, .25f, .8f); }
        public void Kirari(float x, float y, uint c, float hiro = 0, float v = 0) { float a = M.R() * 6.28f; Add(new P { f = kira, x = x + M.R(-hiro, hiro), y = y + M.R(-hiro, hiro), vx = M.Cos(a) * v, vy = M.Sin(a) * v, dr = 3, life = M.R(.3f, .55f), c = c, add = 220 }); }
        public void Wa(float x, float y, uint c, float life = .3f) { Add(new P { f = wa, x = x, y = y, life = life, c = c, add = 120 }); }
        public void Kemuri(float x, float y, float vx = 0) { Add(new P { f = kem, x = x, y = y, vx = vx, vy = -12, dr = 2, life = .42f, c = E.C(0xffffff, .8f), usu = true }); }
        public void Tama(float x, float y, float vx, float vy, float g, int c, float life) { Add(new P { f = dot, x = x, y = y, vx = vx, vy = vy, g = g, dr = 1.4f, life = life, c = E.C(c, .9f), add = 255, usu = true }); }
        public void Ha(float x, float y) { Add(new P { f = ha, x = x, y = y, vx = M.R(-22, -8), vy = M.R(10, 20), life = M.R(5, 8), c = E.C(0xffffff, .9f), yure = M.R(5, 11), maru = true }); }

        public void Susumu(float dt)
        {
            for (int i = 0; i < n; i++) { p[i].t += dt; if (p[i].t >= p[i].life) { p[i] = p[--n]; i--; continue; } p[i].vy += p[i].g * dt; float k = M.Exp(-p[i].dr * dt); if (p[i].dr > 0) { p[i].vx *= k; p[i].vy = p[i].g > 0 ? p[i].vy : p[i].vy * k; } p[i].x += p[i].vx * dt; p[i].y += p[i].vy * dt; }
            for (int i = 0; i < hn; i++) { h[i].t += dt; if (h[i].t >= h[i].life) { h[i] = h[--hn]; i--; } }
        }
        public void Kaku()
        {
            for (int i = 0; i < n; i++) { var q = p[i]; float k = q.t / q.life; int f = q.maru ? (int)(q.t * 11) % q.f.Length : Math.Min(q.f.Length - 1, (int)(k * q.f.Length)); uint c = q.usu ? E.A(q.c, 1 - k) : q.maru && k > .7f && ((int)(q.t * 40) & 1) == 0 ? 0 : q.c; E.D(q.f[f], q.x + (q.yure > 0 ? M.Sin(q.t * 2.4f) * q.yure : 0), q.y, c, q.add); }
            for (int i = 0; i < hn; i++) { float k = h[i].t / h[i].life; Akari(E.hikari, h[i].x, h[i].y, h[i].r * 64, E.C(h[i].c, h[i].a * (1 - k) * (1 - k))); }
        }
        /// <summary>丸い明かり</summary>
        public static void Akari(Kami k, float x, float y, float r, uint c) { var s = E.Get(r > 40 ? "hikari64" : r > 20 ? "hikari32" : "hikari16"); float z = r / (s.w * .5f); E.X(k, s, x, y, z, z, 0, c, 255); }
    }
}
