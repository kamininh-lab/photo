// 横から見た志布志の浜。空、月、海、浜。会話と題の画面に使う
using System;

namespace Waka
{
    public sealed class Hama
    {
        public float t, ao = 1, ake, maku, hikari;      // ao = 月の青（1 → 0）、ake = 夜明け（0〜1）、maku = 夜のふけ方（0〜1）、hikari = 月が強く光る
        readonly float[] hs = new float[360]; readonly Sp tuki, ham, mis; public Hama() { tuki = E.Get("tuki"); ham = E.Get("hama"); mis = E.Get("misaki"); for (int i = 0; i < hs.Length; i++) hs[i] = M.R(); }
        public static bool Tate { get { return E.VW <= E.VH; } } public float Asi { get { return Tate ? E.VH - 216 : E.VH - 96; } } public float Hama0 { get { return Asi - 42; } } public float Suihei { get { return Hama0 - (Tate ? 76 : 44); } } public float TX { get { return M.Floor(Tate ? E.VW * .62f : E.VW * .72f); } } public float TY { get { return Tate ? 190 : 84; } }
        public void Susumu(float dt) { t += dt; }
        static uint Iro(float u, float m, float a) { int ue = (int)Mix3(0x100c34, 0x080a26, 0x2c3c78, m, a), na = (int)Mix3(0x34246c, 0x162256, 0x8468a0, m, a), si = (int)Mix3(0x8a4a84, 0x2c4a8c, 0xffb48c, m, a); return u < .55f ? E.Mix(ue, na, u / .55f) : E.Mix(na, si, (u - .55f) / .45f); }
        static uint Mix3(int a, int b, int c, float m, float k) { uint x = E.Mix(a, b, m); int y = (int)((x & 255) << 16 | (x >> 8 & 255) << 8 | (x >> 16 & 255)); x = E.Mix(y, c, k); return (x & 255) << 16 | (x >> 8 & 255) << 8 | (x >> 16 & 255); }
        public void Kaku()
        {
            float su = M.Floor(Suihei), h0 = M.Floor(Hama0), W = E.VW; for (float y = 0; y < su; y += 4) E.Hako(E.bg, 0, y, W, 4, Iro(y / su, maku, ake));
            for (int i = 0; i < 90; i++) { float x = hs[i * 3] * W, y = hs[i * 3 + 1] * su * .9f, b = (.5f + .5f * M.Sin(t * (1 + hs[i * 3 + 2] * 2) + i)) * (1 - ake * 1.2f) * (1 - y / su * .6f); if (b > 0) E.Hako(E.bg, M.Floor(x), M.Floor(y), i % 11 == 0 ? 2 : 1, 1, E.C(0xffffff, .25f + .7f * b)); }
            uint tc = E.Mix(0xfff0d0, 0x8cc4ff, ao); float g = (.55f + .08f * M.Sin(t * 1.3f)) * ao + .22f + hikari; Tubu.Akari(E.bg, TX, TY, 150, E.A(E.Mix(0xffd8a0, 0x2c6ce8, ao), M.C1(g * .6f))); Tubu.Akari(E.bg, TX, TY, 86, E.A(E.Mix(0xffe8c0, 0x58a8ff, ao), M.C1(g * .7f))); E.D(E.bg, tuki, TX, TY, E.A(tc, 1 - ake * .25f)); if (ao > 0) { float p = .6f + .4f * M.Sin(t * 3.1f); Tubu.Akari(E.bg, TX - 12, TY + 9, 15 + 5 * hikari * 4, E.C(0xc8f0ff, ao * p)); E.D(E.bg, E.Get("kira" + (int)(M.Fr(t * .8f) * 5)), TX - 12, TY + 9, E.C(0xffffff, ao)); }
            for (float x = M.Floor(W * .5f) - 480; x < W; x += 960) E.D(E.bg, mis, x, su); for (float y = su; y < h0 + 30; y += 3) { float u = (y - su) / (h0 + 30 - su); E.Hako(E.bg, 0, y, W, 3, E.Mix((int)Mix3(0x3c3a80, 0x1c3470, 0xc88c98, maku, ake), (int)Mix3(0x141848, 0x0c1a48, 0x3c5490, maku, ake), M.Sqrt(u))); }
            for (int i = 0; i < 70; i++) { float u = hs[i * 3 + 1], y = M.Floor(su + 2 + u * u * (h0 + 16 - su)), w = (2 + 14 * u) * (.5f + hs[i * 3]), x = hs[i * 3] * (W + 40) - 20 + M.Sin(t * .5f + i) * 5; E.Hako(E.bg, M.Floor(x), y, M.Floor(w), 1, E.C(ake > .5f ? 0xffd0b0 : 0x6c9ce0, .22f + .2f * M.Sin(t * 1.7f + i))); }
            for (int i = 0; i < 44; i++) { float u = i / 44f, y = M.Floor(su + 1 + u * (h0 + 14 - su)), w = (5 + 26 * u) * (.35f + .65f * M.Mura(i * 1.7f + t * 1.6f)), x = TX + (M.Mura(i * 2.3f + t * .9f + 50) - .5f) * 16 * (1 + u); E.Hako(E.bg, M.Floor(x - w * .5f), y, M.Floor(w), 1, E.A(tc, (.9f - .3f * u) * (1 - ake * .5f))); }      // 月の道
            E.D(E.bg, ham, M.Floor(W * .5f) - 480, h0 - 22 + M.Floor(M.Sin(t * .7f) * 1.5f + .5f)); E.Hako(E.bg, 0, h0 + 300, W, E.VH, E.C(0x343052));
            E.Hako(E.hikari, 0, 0, W, h0 - 2, E.C(0x808080)); E.Hako(E.hikari, 0, h0 - 2, W, E.VH, E.Mix((int)Mix3(0x6a5a84, 0x545c90, 0x9a8488, maku, ake), 0x787078, ake * .5f)); Tubu.Akari(E.hikari, TX, h0 + 20, 190, E.A(E.Mix(0x5c4c3c, 0x24508c, ao), .8f));
        }
        public void Kage(float x, float y, float s = 1) { E.X(E.bg, E.Get("kage"), x, y - 1, s, s); }
    }
}
