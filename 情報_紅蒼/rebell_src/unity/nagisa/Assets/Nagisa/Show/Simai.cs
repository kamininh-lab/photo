// 中橋ひまり と 中橋レオナ。主君の 96 こまずつのドット絵から、場面に合うこまを選んで動かす
using System;
using System.Collections.Generic;

namespace Nagisa
{
    public sealed class Simai
    {
        struct Ug { public int[] k; public float fps; public bool loop; } static Ug L(float f, params int[] k) { return new Ug { k = k, fps = f, loop = true }; } static Ug O(float f, params int[] k) { return new Ug { k = k, fps = f }; }
        // 二人に同じ動き
        static readonly Dictionary<string, Ug> U = new Dictionary<string, Ug> { ["matu"] = L(3, 0, 0, 1, 1, 2, 2, 3, 3), ["ketui"] = O(7, 4, 5, 6, 7), ["aruku"] = L(7, 8, 9, 10, 11), ["hasiru"] = L(10, 12, 13, 14, 15), ["tobu"] = O(13, 16, 17, 18, 19, 20, 21, 22, 23), ["furi"] = O(5, 28, 29, 30, 31), ["ura"] = L(1, 30), ["aisatu"] = O(6, 32, 33, 34, 35), ["odoroki"] = O(9, 36, 37, 38, 39), ["tere"] = O(6, 40, 41, 42, 43), ["hiza"] = O(6, 68, 69, 70, 71), ["makeru"] = O(6, 64, 65, 68, 69, 70, 71), ["ando"] = O(5, 76, 77, 78, 79) };
        static readonly Dictionary<string, Ug> UH = new Dictionary<string, Ug> { ["irekae"] = O(24, 89, 90, 91, 90, 88), ["kamae"] = O(7, 48, 49, 50, 51), ["utu"] = O(10, 52, 53, 54, 54, 55), ["hikui"] = O(7, 56, 57, 58, 59), ["miru"] = O(5, 60, 61, 62, 63), ["sagasu"] = O(6, 80, 81, 82, 83), ["memo"] = L(4, 84, 85, 86, 87), ["te"] = O(7, 88, 89, 90, 91), ["omoide"] = O(4, 92, 93, 94, 95) };
        static readonly Dictionary<string, Ug> UL = new Dictionary<string, Ug> { ["irekae"] = O(24, 81, 82, 83, 82, 80), ["utu"] = O(12, 80, 81, 82, 83, 83, 83), ["kekkai"] = O(9, 84, 85, 86, 87), ["jikoku"] = O(5, 48, 49, 50, 51), ["tanmatu"] = L(4, 52, 53, 54, 55), ["kaiseki"] = L(5, 56, 57, 58, 59), ["hirameki"] = O(7, 60, 61, 62, 63), ["te"] = O(7, 80, 81, 82, 83), ["kaifuku"] = O(7, 92, 93, 94, 95) };
        readonly Dictionary<string, Ug> w; readonly Sp[] h; public readonly bool hima; public float x, y, t, vx, hop; public bool flip, kage = true; string na = "matu", moto = "matu"; float nokori; public string Na { get { return na; } }
        public Simai(bool hima) { this.hima = hima; h = E.Retu(hima ? "h" : "l", 96); w = hima ? UH : UL; }
        Ug G(string n) { Ug u; return w.TryGetValue(n, out u) ? u : U[n]; }
        /// <summary>動きを始める。dur 秒たつと、ふだんの動きへもどる。0 なら続ける</summary>
        public void Do(string n, float dur = 0) { na = n; t = 0; nokori = dur; } public void Fudan(string n) { moto = n; if (nokori <= 0 && na != n) { na = n; t = 0; } }
        public void Susumu(float dt) { t += dt; x += vx * dt; hop = Math.Max(0, hop - dt * 3.2f); if (nokori > 0 && (nokori -= dt) <= 0) { na = moto; t = 0; } }
        public int Koma { get { var u = G(na); int i = (int)(t * u.fps); return u.k[u.loop ? i % u.k.Length : Math.Min(i, u.k.Length - 1)]; } }
        public void Kaku(int flash = 0) { if (kage) { E.Hako(E.fg, M.Floor(x - 15), M.Floor(y - 2), 30, 3, E.C(0x05060f, .32f)); E.Hako(E.fg, M.Floor(x - 11), M.Floor(y - 3), 22, 5, E.C(0x05060f, .32f)); } E.D(E.fg, h[Koma], x, y - M.Floor(M.Sin(hop * M.PI) * 12), E.SIRO, 0, flash, flip); }
    }

    /// <summary>押せる札ひとつ</summary>
    public sealed class Botan { public string id, ji; public float x, y, w = 150, h = 26; public Func<string> atai; }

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
                E.FutoNaka(q.x + q.w * .5f, y + M.Floor((q.h - 21) * .5f), s, 0xffffff, on ? 0xffe4b0 : 0xbfe4ff, on ? 0x6a1838 : 0x0c1a44, a); if (on) E.D(E.Get("kame" + ((int)(t * 7) & 3)), q.x - 12, y + q.h * .5f + 7, E.A(E.SIRO, a), 0, 0, true);
            }
        }
    }
}
