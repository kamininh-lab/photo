// 光の粒、かけら、輪、ねじ。どれも短い命
using System;

namespace Raji
{
    public sealed class Tubu
    {
        struct P { public Sp[] f; public float x, y, vx, vy, g, dr, t, life, yure; public uint c; public int add; public bool maru, usu; }
        readonly P[] p = new P[700]; int n; readonly Sp[] kira, wa, kem, ha, dot, ten;
        struct H { public float x, y, r, t, life; public int c; public float a; } readonly H[] h = new H[80]; int hn;
        public Tubu() { kira = E.Retu("kira", 5); wa = E.Retu("wa", 6); kem = E.Retu("kemuri", 5); ha = new[] { E.Get("nat0") }; dot = new[] { E.Get("hikari8") }; ten = new[] { E.Get("ten") }; }
        void Add(P q) { if (n < p.Length) p[n++] = q; }
        /// <summary>まわりを照らす光（背景の明るさへ足す）</summary>
        public void Hikari(float x, float y, float r, int c, float life, float a = 1) { if (hn < h.Length) h[hn++] = new H { x = x, y = y, r = r, c = c, life = life, a = a }; }
        /// <summary>ねじが、ぱっと とびちる</summary>
        public void Hajike(float x, float y, int kazu, float v = 70) { for (int i = 0; i < kazu; i++) Hana(x + M.R(-6, 6), y + M.R(-4, 4), v * M.R(.6f, 1.3f)); Hikari(x, y, .8f, 0xe04860, .5f, .8f); }
        public void Hibana(float x, float y, int kazu = 10) { for (int i = 0; i < kazu; i++) { float a = -M.PI * M.R(), v = M.R(70, 200); Add(new P { f = kira, x = x, y = y, vx = M.Cos(a) * v, vy = M.Sin(a) * v, g = 380, dr = 1, life = M.R(.25f, .5f), c = E.C(i % 3 == 0 ? 0xffffff : i % 3 == 1 ? 0xffc87c : 0xff6cc0), add = 220 }); } }
        public void Kirari(float x, float y, uint c, float hiro = 0, float v = 0) { float a = M.R() * 6.28f; Add(new P { f = kira, x = x + M.R(-hiro, hiro), y = y + M.R(-hiro, hiro), vx = M.Cos(a) * v, vy = M.Sin(a) * v, dr = 3, life = M.R(.3f, .55f), c = c, add = 220 }); }
        public void Wa(float x, float y, uint c, float life = .3f) { Add(new P { f = wa, x = x, y = y, life = life, c = c, add = 120 }); }
        public void Kemuri(float x, float y, float vx = 0) { Add(new P { f = kem, x = x, y = y, vx = vx, vy = -12, dr = 2, life = .42f, c = E.C(0xffffff, .7f), usu = true }); }
        public void Tama(float x, float y, float vx, float vy, float g, int c, float life) { Add(new P { f = dot, x = x, y = y, vx = vx, vy = vy, g = g, dr = 1.4f, life = life, c = E.C(c, .9f), add = 255, usu = true }); }
        public void Hana(float x, float y, float v = 12) { float a = M.R() * 6.28f; Add(new P { f = ha, x = x, y = y, vx = M.Cos(a) * v, vy = M.Sin(a) * v - v * .3f, g = v > 20 ? 130 : 8, dr = 1.2f, life = v > 20 ? M.R(.5f, .9f) : M.R(4, 7), c = E.SIRO, yure = v > 20 ? 0 : 8, maru = true }); }
        /// <summary>けずれた、かけら</summary>
        public void Kakera(float x, float y, float vx, float vy, int c) { Add(new P { f = ten, x = x, y = y, vx = vx, vy = vy, g = 420, dr = .6f, life = M.R(.3f, .6f), c = E.C(c) }); }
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
        public static void Suji(float x0, float y0, float x1, float y1, float hiro, int c, float a) { float ex = x1 - x0, ey = y1 - y0, l = M.Sqrt(ex * ex + ey * ey); if (l < 1 || a <= 0) return; float nx = -ey / l, ny = ex / l; for (int i = -7; i <= 7; i++) { float q = i / 7f, b = a * (1 - q * q * .8f) * .11f, X = x1 + nx * q * hiro, Y = y1 + ny * q * hiro; for (int j = 1; j <= 5; j++) { float u = .5f + j * .1f, v = b * .3f; E.Sen(E.fg, x0, y0, x0 + (X - x0) * u, y0 + (Y - y0) * u, hiro * u / 5f, E.C(c, v), 255); E.Sen(E.hikari, x0, y0, x0 + (X - x0) * u, y0 + (Y - y0) * u, hiro * u / 3.4f, E.C(c, v * .8f), 255); } } }
    }
}
