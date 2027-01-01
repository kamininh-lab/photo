// 与論 ひなた。主君の 96 こまのドット絵から、場面に合うこまを選んで動かす。物語は大きい姿、町は小さい姿
using System;
using System.Collections.Generic;

namespace Todoke
{
    public sealed class Hina
    {
        struct Ug { public int[] k; public float fps; public bool loop; } static Ug L(float f, params int[] k) { return new Ug { k = k, fps = f, loop = true }; } static Ug O(float f, params int[] k) { return new Ug { k = k, fps = f }; }
        static readonly Dictionary<string, Ug> U = new Dictionary<string, Ug> {
            ["matu"] = L(3, 0, 0, 1, 1, 2, 2, 3, 3), ["kamae"] = O(8, 4, 5, 6, 7), ["aruku"] = L(8, 8, 9, 10, 11), ["hasiru"] = L(13, 12, 13, 14, 15), ["tobu"] = O(16, 16, 17, 18, 20, 21, 22, 23), ["yubi"] = O(7, 32, 33, 34), ["hanasu"] = L(4, 32, 35, 36, 37), ["tere"] = O(5, 36, 38, 39), ["kaku"] = L(3, 40, 41), ["ojigi"] = O(6, 43, 42, 42, 43, 44), ["hirogeru"] = O(7, 44, 45, 46, 47), ["makeru"] = O(7, 64, 66, 67, 67, 64), ["tukare"] = L(3, 68, 69), ["hiza"] = O(5, 69, 70, 71), ["kagamu"] = O(5, 75, 73, 72), ["tatu"] = O(5, 72, 73, 74, 75), ["oku"] = O(9, 75, 73, 72, 73, 75), ["yatta"] = O(8, 76, 77, 78, 78, 79), ["ando"] = O(3, 76, 79), ["korogaru"] = O(14, 28, 29, 30, 31), ["mau"] = O(9, 88, 89, 90, 91, 88) };
        readonly Dictionary<int, Sp> e = new Dictionary<int, Sp>(); readonly bool dai; public bool hana = true; public float x, y, t, vx, hop, a = 1; public bool flip, kage = true; string na = "matu", moto = "matu"; float nokori; public string Na { get { return na; } }
        public Hina(bool dai) { this.dai = dai; }
        public void Do(string n, float dur = 0) { na = n; t = 0; nokori = dur; } public void Fudan(string n) { moto = n; if (nokori <= 0 && na != n) { na = n; t = 0; } } public void Yameru() { nokori = 0; na = moto; t = 0; }
        public void Susumu(float dt) { t += dt; x += vx * dt; hop = Math.Max(0, hop - dt * 3.2f); if (nokori > 0 && (nokori -= dt) <= 0) { na = moto; t = 0; } }
        public int Koma { get { var u = U[na]; int i = (int)(t * u.fps); return u.k[u.loop ? i % u.k.Length : Math.Min(i, u.k.Length - 1)]; } }
        Sp G(int k) { Sp s; int key = k + (hana ? 0 : 100); if (e.TryGetValue(key, out s)) return s; if (!hana && !E.S.TryGetValue((dai ? "i" : "d") + k, out s) || hana) s = E.Get((dai ? "h" : "c") + k); return e[key] = s; }
        public void Kaku(int flash = 0) { Kaku(Koma, x, y - M.Floor(M.Sin(hop * M.PI) * 12), flip, a, flash); }
        public void Kaku(int k, float X, float Y, bool fl, float al, int flash = 0) { float w = dai ? 15 : 9; if (kage) { E.Hako(E.fg, M.Floor(X - w), M.Floor(y - 2), w * 2, dai ? 3 : 2, E.C(0x05060f, .34f * al)); E.Hako(E.fg, M.Floor(X - w * .72f), M.Floor(y - 3), M.Floor(w * 1.44f), dai ? 5 : 4, E.C(0x05060f, .34f * al)); } E.D(E.fg, G(k), X, Y, E.C(0xffffff, al), 0, flash, fl); }
    }

    /// <summary>押せる札ひとつ</summary>
    public sealed class Botan { public string id, ji; public float x, y, w = 150, h = 26; public Func<string> atai; public bool In(Te t) { return t.x >= x && t.x < x + w && t.y >= y && t.y < y + h; } }

    /// <summary>札のならび。キー・マウス・指のどれでも選べる</summary>
    public sealed class Erabu
    {
        public readonly List<Botan> b = new List<Botan>(); public int ima, gyo; float t, osT = -9;      // gyo = 2 列にならべた時の、ひと列の数（0 = ひと列だけ）
        public Erabu Add(string id, string ji, Func<string> atai = null) { b.Add(new Botan { id = id, ji = ji, atai = atai }); return this; }
        public void Tate(float cx, float y, float w = 150, float h = 26, float ma = 6) { foreach (var q in b) { q.w = w; q.h = h; q.x = cx - w * .5f; q.y = y; y += h + ma; } }
        public void Yoko(float cx, float y, float w = 120, float h = 26, float ma = 10) { float s = b.Count * w + (b.Count - 1) * ma, x = cx - s * .5f; foreach (var q in b) { q.w = w; q.h = h; q.x = x; q.y = y; x += w + ma; } }
        public string Susumu(float dt, ref Te te, IPage pg)
        {
            t += dt; if (b.Count == 0) return null; int o = ima; bool yoko = gyo > 0 && ima < gyo * 2; if (yoko) { if (te.hidariOsu && ima >= gyo) ima -= gyo; else if (te.migiOsu && ima < gyo) ima += gyo; } if (te.ueOsu || te.hidariOsu && !yoko) ima = (ima + b.Count - 1) % b.Count; if (te.sitaOsu || te.migiOsu && !yoko) ima = (ima + 1) % b.Count;
            for (int i = 0; i < b.Count; i++) { var q = b[i]; bool nai = te.x >= q.x && te.x < q.x + q.w && te.y >= q.y - 2 && te.y < q.y + q.h + 2; if (nai && (te.ugoku || te.osu)) ima = i; if (nai && te.osu) { pg.Oto("osu", 0, 1, 0, 0); osT = t; return q.id; } }
            if (o != ima) pg.Oto("erabu", ima, .7f, 0, 0); if (te.kettei) { pg.Oto("osu", 0, 1, 0, 0); osT = t; return b[ima].id; } return null;
        }
        public void Kaku(float a = 1)
        {
            for (int i = 0; i < b.Count; i++)
            {
                var q = b[i]; bool on = i == ima; float os = on ? t - osT : 9, y = q.y + (os < .08f ? 2 : on ? M.Floor(M.Sin(t * 5) * 1.1f + .5f) - 1 : 0); string s = q.ji + (q.atai != null ? "　" + q.atai() : "");
                E.Mado(E.Get(on ? "mado_osu2" : "mado_osu"), q.x, y, q.w, q.h, 9, E.A(E.SIRO, a), os < .5f && ((int)(os * 24) & 1) == 0 ? 150 : 0);
                E.FutoNaka(q.x + q.w * .5f, y + M.Floor((q.h - 21) * .5f), s, 0xffffff, on ? 0xffe4b0 : 0xbfe4ff, on ? 0x6a1838 : 0x0c1a44, a); if (on) E.D(E.Get("hana1"), q.x - 8, y + q.h * .5f, E.A(E.SIRO, a));
            }
        }
    }
}
