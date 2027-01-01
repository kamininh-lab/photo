// 物語の場面の景色。岬と通り、夜と朝。星のまたたき、海のきらめき、町の灯り
using System;

namespace Todoke
{
    public sealed class Keshiki
    {
        public float t, asa, ageru, waki = 300, yoko, akari = 1, kurai, kesL, kesR; public string na; readonly Sp y0, a0, ym, am, ak; struct Hosi { public float x, y, s, p; } readonly Hosi[] hosi = new Hosi[40], kg = new Hosi[44];
        public Keshiki(string na) { this.na = na; y0 = E.Get("y_" + na); a0 = E.Get("a_" + na); ym = E.Get("y_mae"); am = E.Get("a_mae"); ak = E.Get("y_akari"); for (int i = 0; i < hosi.Length; i++) hosi[i] = new Hosi { x = M.R(0, 960), y = M.R(0, 590), s = M.R(.6f, 2.4f), p = M.R() * 9 }; for (int i = 0; i < kg.Length; i++) kg[i] = new Hosi { x = M.R(), y = M.R(), s = M.R(.5f, 1.4f), p = M.R() * 9 }; }
        public static bool Tate { get { return E.VW <= E.VH; } }
        public float OX { get { return M.Floor(M.Clamp(Tate ? -waki : E.VW * .5f - 480 - yoko, E.VW - 960, 0)); } } public float OY { get { return M.Floor(E.VH - 800 - ageru); } }
        public void Susumu(float dt) { t += dt; }
        public void Kaku()
        {
            float ox = OX, oy = OY; bool tori = na == "tori"; E.Hako(E.bg, 0, 0, E.VW, E.VH, E.C(0x0a0e2a)); Hito(y0, ox, oy, 1); if (asa > 0) Hito(a0, ox, oy, asa); if (!tori && asa < 1) E.D(E.bg, ak, ox, oy, E.C(0xffffff, akari * (1 - asa)));
            for (int i = 0; i < hosi.Length; i++) { float b = M.C1(M.Sin(t * hosi[i].s + hosi[i].p) * 1.5f - .3f) * (1 - asa); if (b <= 0) continue; float x = M.Floor(ox + hosi[i].x), y = M.Floor(oy + hosi[i].y); E.Hako(E.bg, x, y, 1, 1, E.C(0xfff6e0, b)); if (b > .7f && (i & 3) == 0) { E.Hako(E.bg, x - 1, y, 3, 1, E.C(0xcfe2ff, .5f)); E.Hako(E.bg, x, y - 1, 1, 3, E.C(0xcfe2ff, .5f)); } }
            for (int i = 0; i < kg.Length; i++) { float v = kg[i].y * kg[i].y, y = oy + 640 + v * (tori ? 46 : 54), x = ox + (tori ? 424 + kg[i].x * 110 : 420 + M.Fr(kg[i].x + t * .004f * kg[i].s) * 520), b = M.C1(M.Sin(t * kg[i].s * 1.6f + kg[i].p)) * .7f; if (!tori && y > oy + 690 - 30 * M.C1((x - ox - 700) / 240)) continue; E.Hako(E.bg, M.Floor(x), M.Floor(y), 2 + v * 4, 1, E.C(asa > .5f ? 0xfff6d8 : 0xbfe8ff, b)); }
            E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.Mix(0x767682, 0x828080, asa)); if (kurai > 0) E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(0x000008, kurai)); if (asa < 1) { Tubu.Akari(E.hikari, ox + 236, oy + 502, 180, E.C(0x40506a, .5f * (1 - asa))); Tubu.Akari(E.fg, ox + 236, oy + 502, 60, E.C(0xc8e8ff, .14f * (1 - asa))); } if (tori && asa < 1) { Mado(ox + 264, oy + 658, 62, kesL); Mado(ox + 664, oy + 656, 66, kesR); Tubu.Akari(E.hikari, ox + 290, oy + 684, 110, E.C(0xa86028, .55f * (1 - asa) * (1 - kesL))); Tubu.Akari(E.hikari, ox + 696, oy + 684, 110, E.C(0xa86028, .55f * (1 - asa) * (1 - kesR))); }
        }
        /// <summary>家の窓の灯りを消す</summary>
        static void Mado(float x, float y, float w, float k) { if (k > 0) E.Hako(E.hikari, x, y, w, 36, E.C(0x181c30, k)); }
        void Hito(Sp s, float ox, float oy, float a) { E.D(E.bg, s, ox, oy, E.C(0xffffff, a)); for (float y = oy + 800; y < E.VH; y += 30) E.CutE(E.bg, s, 0, 768, 960, 30, ox, y, E.C(0xffffff, a)); }
        public void Mae() { E.D(E.fg, ym, OX, OY, E.C(0xb0b0c0, 1 - asa)); if (asa > 0) E.D(E.fg, am, OX, OY, E.C(0xffffff, asa)); }
    }
}
