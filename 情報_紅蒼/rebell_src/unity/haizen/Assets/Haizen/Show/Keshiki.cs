// 茶花の通りの朝と、食堂の中
using System;
using System.Collections.Generic;

namespace Haizen
{
    /// <summary>外：茶花の通り、夜明け</summary>
    public sealed class Keshiki
    {
        public float t, ageru, waki = 300, yoko; readonly Sp a0, am; readonly float[] kg = new float[132]; public float[] to = new float[2];      // to = 戸の明るさ（左の家、右の家）
        public Keshiki() { a0 = E.Get("tori"); am = E.Get("mae"); for (int i = 0; i < kg.Length; i++) kg[i] = M.R(); }
        public static bool Tate { get { return E.VW <= E.VH; } }
        public float OX { get { return M.Floor(M.Clamp(Tate ? -waki : E.VW * .5f - 480 - yoko, E.VW - 960, 0)); } } public float OY { get { return M.Floor(E.VH - 800 - ageru); } }
        public void Susumu(float dt) { t += dt; }
        public void Kaku()
        {
            float ox = OX, oy = OY; E.Hako(E.bg, 0, 0, E.VW, E.VH, E.C(0x28306c)); E.D(E.bg, a0, ox, oy); for (float y = oy + 800; y < E.VH; y += 30) E.Cut(E.bg, a0, 0, 768, 960, 30, ox, y);
            for (int i = 0; i < 44; i++) { float v = kg[i * 3] * kg[i * 3]; E.Hako(E.bg, M.Floor(ox + 424 + kg[i * 3 + 1] * 110), M.Floor(oy + 640 + v * 46), 2 + v * 4, 1, E.C(0xfff6d8, M.C1(M.Sin(t * (.8f + kg[i * 3 + 2]) + i)) * .7f)); }
            E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(0x828080)); Tubu.Akari(E.hikari, ox + 480, oy + 640, 190, E.C(0x584020, .7f));
            for (int i = 0; i < 2; i++) if (to[i] > 0) { float x = ox + (i == 0 ? 236 : 690); Tubu.Akari(E.hikari, x, oy + 690, 70, E.C(0xc08040, .8f * to[i])); E.Hako(E.bg, x - 12, oy + 656, 24 * to[i], 40, E.C(0xffd890, .9f * to[i])); E.Hako(E.fg, x - 12, oy + 656, 24 * to[i], 40, E.C(0xffc060, .2f * to[i]), 255); }
        }
        public void Mae() { E.D(E.fg, am, OX, OY); }
    }

    /// <summary>中：食堂。床、台所、のれん、机、朝の光</summary>
    public sealed class Heya
    {
        public Ma ma; public float t, hi = .2f; readonly Sp[] nr = E.Retu("noren", 4), kem = E.Retu("kemuri", 5), neko = E.Retu("neko", 2); readonly Sp yuka = E.Get("yuka"), kabe = E.Get("kabe"), iri = E.Get("iriguti"), tk = E.Get("tukue"), siki = E.Get("siki"), kL = E.Get("kageL"), kS = E.Get("kage"); struct Yu { public float x, y, t; } readonly Yu[] yu = new Yu[14]; float yuT; int yuN;
        public Heya(Ma m) { ma = m; for (int i = 0; i < yu.Length; i++) yu[i].t = 9; }
        public void Susumu(float dt) { t += dt; if ((yuT -= dt) < 0) { yuT = .28f; yu[yuN] = new Yu { x = (yuN & 1) == 0 ? -96 : 66, y = -36, t = 0 }; yu[yuN].x += M.R(-8, 8); yuN = (yuN + 1) % yu.Length; } for (int i = 0; i < yu.Length; i++) yu[i].t += dt; }
        public void Yuka()
        {
            float cx = ma.cx, d = ma.dai; for (float y = M.Floor(d + 14); y < E.VH; y += 96) for (float x = cx - 96 - 192 * 3; x < E.VW; x += 192) if (x > -192) E.D(E.bg, yuka, x, y); if (ma.tate) E.D(E.bg, iri, cx, M.Floor(ma.soko + 12)); E.Hako(E.bg, 0, d + 14, E.VW, 7, E.C(0x1a0e24, .28f)); E.Hako(E.bg, 0, d + 14, E.VW, 3, E.C(0x1a0e24, .25f));
            E.D(E.bg, kabe, cx, d); for (int i = 0; i < yu.Length; i++) if (yu[i].t < 2) { float k = yu[i].t / 2; E.D(E.bg, kem[Math.Min(4, (int)(k * 5))], cx + yu[i].x + M.Sin(t + i) * 4, d + yu[i].y - k * 46, E.C(0xfff0e0, .5f * (1 - k))); } for (int i = 0; i < 8; i++) E.D(E.bg, nr[((int)(t * 2.2f + i * .7f)) & 3], cx - 176 + i * 44 + 22, d - 112); for (int i = 0; i < Ma.TANA; i++) E.D(E.bg, siki, ma.KX(i), d - 3);
            for (int i = 0; i < 6; i++) E.D(E.bg, kL, ma.tx[i], ma.ty[i] + 9, E.C(0xffffff, .8f));
            // 光。明けの青から、金色の朝へ
            E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.Mix(0x6c6c8e, 0x827c74, M.C1(hi * 1.15f))); Tubu.Akari(E.hikari, cx - 90, d - 30, 90, E.C(0x58301c, .8f)); Tubu.Akari(E.hikari, cx + 66, d - 30, 90, E.C(0x58301c, .8f)); float a = .12f + .88f * hi;
            if (!ma.tate) { for (int s = -1; s <= 1; s += 2) Tubu.Akari(E.hikari, cx + s * 256, d - 60, 110, E.C(0x604838, .9f * a)); for (int i = 0; i < 3; i++) { float y = d + 34 + i * 62, L = E.VW * (.35f + .75f * hi); for (int j = 0; j < 3; j++) E.Sen(E.hikari, -20, y - 20, L * (1 - j * .12f), y + L * .17f, 34 - j * 9, E.C(0x6a4a26, .24f * a), 255); } Tubu.Akari(E.hikari, 0, ma.DY - 20, 170, E.C(0x7a5834, .8f * a)); }
            else { for (int i = 0; i < 3; i++) { float x = cx - 90 + i * 74, L = (ma.soko - d) * (.35f + .7f * hi); for (int j = 0; j < 3; j++) E.Sen(E.hikari, x, ma.soko + 60, x + L * .22f, ma.soko + 30 - L * (1 - j * .12f), 40 - j * 10, E.C(0x6a4a26, .24f * a), 255); } Tubu.Akari(E.hikari, cx, ma.soko + 50, 210, E.C(0x7a5834, .9f * a)); }
        }
        public void Tukue(int i) { E.D(E.bg, tk, ma.tx[i], ma.ty[i]); }
        public void Kazari(List<Mono> l) { if (E.VW > 690) { Add(l, 10, 0, ma.x0 - 6, ma.dai + 84); Add(l, 10, 2, ma.x1 + 6, ma.dai + 84); } if (E.VW > 720) { Add(l, 10, 1, ma.x1 + 14, E.VH - 78); } if (ma.tate) { Add(l, 11, 0, ma.cx + 128, ma.soko + 6); } else if (E.VW > 690) Add(l, 11, 0, ma.x0 - 2, E.VH - 74); }
        static void Add(List<Mono> l, int k, int n, float x, float y) { l.Add(new Mono { k = k, n = n, x = x, y = y }); }
        public void KazariKaku(Mono m) { if (m.k == 10) E.D(E.bg, E.Get(m.n == 0 ? "tubo0" : m.n == 1 ? "tubo1" : "tubo2"), m.x, m.y); else E.D(E.bg, neko[(int)(t * .8f) & 1], m.x, m.y); }
        public void Kage(float x, float y, float a = 1) { E.D(E.bg, kS, x, y, E.C(0xffffff, a)); }
    }
    /// <summary>奥から手前へ、ならべて描く物</summary>
    public struct Mono { public int k, n; public float x, y; public object o; public static int Kurabe(Mono a, Mono b) { int c = a.y.CompareTo(b.y); return c != 0 ? c : a.x != b.x ? a.x.CompareTo(b.x) : a.k.CompareTo(b.k); } }

    /// <summary>人の絵の出し方</summary>
    public static class Hito
    {
        static readonly Dictionary<int, Sp> G = new Dictionary<int, Sp>(), F = new Dictionary<int, Sp>(); static readonly string[] P = { "sw", "sb", "so", "se", "sf", "sk", "w0", "w1", "w2", "w3" };
        static Sp Kyaku(int h, int p) { Sp s; int k = h * 16 + p; if (!G.TryGetValue(k, out s)) G[k] = s = h >= 20 ? E.Get(h == 20 ? "NK" : "NA") : E.Get("g" + h + P[p]); return s; }
        static readonly string[][] U = { new[] { "k_idle", "k_walk", "k_run", "k_hurt1", "k_gem0", "k_joy2", "k_joy3" }, new[] { "a_idle", "a_walk", "a_run", "a_hurt1", "a_gem0", "a_joy2", "a_joy3" }, new[] { "h_idle", "h_walk", "h_run", "h_hurt0", "h_taunt1", "h_victory0", "h_victory0" } };
        static Sp Hataraku(int w, int u, int f) { Sp s; int k = w * 100 + u * 10 + f; if (!F.TryGetValue(k, out s)) F[k] = s = E.Get(U[w][u] + (u < 3 ? f.ToString() : "")); return s; }
        /// <summary>お客さん。p = 0 座る、1 まばたき、2 注文、3・4 食べる、5 こまる、6〜9 歩く</summary>
        public static void K(int h, int p, float x, float y, bool flip = false, float a = 1, int flash = 0) { E.D(E.bg, Kyaku(h, p), x, y, E.C(0xffffff, a), 0, flash, flip); }
        /// <summary>働く人。u = 0 立つ、1 歩く、2 走る、3 びっくり、4 わたす、5・6 よろこぶ</summary>
        public static void W(int w, int u, int f, float x, float y, bool flip, int flash = 0) { E.D(E.bg, Hataraku(w, u, f), x, y, E.SIRO, 0, flash, flip); }
    }
}
