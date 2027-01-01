// 梨之迫ほのか。主君の 96 こまのドット絵から、場面に合うこまを選んで動かす
using System;
using System.Collections.Generic;

namespace Awa
{
    public sealed class Hono
    {
        struct Ug { public int[] k; public float fps; public bool loop; public float hop; }
        static readonly Dictionary<string, Ug> U = new Dictionary<string, Ug>
        {
            ["matu"] = new Ug { k = new[] { 48 }, fps = 1, loop = true }, ["kangae"] = new Ug { k = new[] { 52, 53, 54, 55, 55, 55, 54 }, fps = 4 }, ["utu"] = new Ug { k = new[] { 49, 93, 93, 92 }, fps = 12 }, ["yorokobi"] = new Ug { k = new[] { 84, 85, 86, 87, 86, 87 }, fps = 8, hop = 5 }, ["kansei"] = new Ug { k = new[] { 80, 81, 82, 83, 82, 83, 82, 83, 83 }, fps = 8, hop = 9 }, ["banzai"] = new Ug { k = new[] { 82, 83 }, fps = 4, loop = true, hop = 7 },
            ["odoroki"] = new Ug { k = new[] { 57, 58, 59, 59, 59, 58 }, fps = 9 }, ["tere"] = new Ug { k = new[] { 60, 61, 62, 63, 63, 63, 62 }, fps = 6 }, ["neru"] = new Ug { k = new[] { 78, 78, 79 }, fps = 1.4f }, ["suwaru"] = new Ug { k = new[] { 78 }, fps = 1, loop = true }, ["aruku"] = new Ug { k = new[] { 8, 9, 10, 11 }, fps = 7, loop = true }, ["hasiru"] = new Ug { k = new[] { 12, 13, 14, 15 }, fps = 10, loop = true }, ["yubi"] = new Ug { k = new[] { 32, 33, 34, 35 }, fps = 9 },
            ["mieru"] = new Ug { k = new[] { 49, 50, 51 }, fps = 7 }, ["ojigi"] = new Ug { k = new[] { 92, 94, 95, 95, 95, 94 }, fps = 6 }, ["te"] = new Ug { k = new[] { 92, 93 }, fps = 4, loop = true }, ["matukaban"] = new Ug { k = new[] { 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2 }, fps = 5, loop = true }, ["miru"] = new Ug { k = new[] { 16, 17, 18, 19 }, fps = 3 }, ["ura"] = new Ug { k = new[] { 6 }, fps = 1, loop = true }, ["oku"] = new Ug { k = new[] { 66, 65, 64 }, fps = 5 }, ["dasu"] = new Ug { k = new[] { 69, 70, 71 }, fps = 6 }, ["korobu"] = new Ug { k = new[] { 73, 74, 74, 75, 75, 75 }, fps = 7 }, ["hanasu"] = new Ug { k = new[] { 28, 29, 30, 31, 30, 29 }, fps = 5 }, ["kagamu"] = new Ug { k = new[] { 76, 77 }, fps = 5 }, ["nemuru"] = new Ug { k = new[] { 79 }, fps = 1, loop = true }, ["hagu"] = new Ug { k = new[] { 84, 84, 84, 85 }, fps = 1.1f }
        };
        static readonly Sp[][] zen = new Sp[2][]; readonly Sp[] h; readonly Sp kabanS; readonly float bai; public float x, y, t, vx; public bool flip, kaban, nuida; string na = "matu", moto = "matu"; float nokori; public string Na { get { return na; } } /// <summary>いま描いている一枚（手だけを、持ち物の前に描きなおす時に使う）</summary>
        static readonly Sp[] nugu = new Sp[97];
        /// <summary>nuida: くつをぬいだ姿（人の家と、自分の家の縁側）。大きい絵の、家に上がる場面で使うこまだけがある</summary>
        Sp Eh(int n) { if (!nuida || !(n >= 8 && n <= 11 || n == 78 || n == 79 || n == 84 || n == 85 || n >= 92 && n <= 95)) return h[n]; return nugu[n] ?? (nugu[n] = E.Get("t" + n)); }
        public Sp Ima { get { return Eh(Koma); } } public int Koma { get { var u = U[na]; int i = (int)(t * u.fps); return u.k[u.loop ? i % u.k.Length : Math.Min(i, u.k.Length - 1)]; } }
        /// <summary>ookii: 遊ぶ画面と題の画面（立って 124 点）。小さいほうは、会話の場面（98 点）</summary>
        public Hono(bool ookii = true) { int i = ookii ? 0 : 1; if (zen[i] == null) zen[i] = E.Retu(ookii ? "h" : "k", 97); h = zen[i]; bai = ookii ? 1.66f : 1.31f; kabanS = E.Get(ookii ? "kabanh" : "kabank"); }
        /// <summary>動きを始める。dur 秒たつと、ふだんの動き（moto）へもどる。0 なら続ける</summary>
        public void Do(string n, float dur = 0) { if (na != n || dur > 0) { na = n; t = 0; } nokori = dur; }
        public void Fudan(string n) { moto = n; if (nokori <= 0) { na = n; t = 0; } }
        public void Susumu(float dt) { t += dt; x += vx * dt; if (nokori > 0 && (nokori -= dt) <= 0) { na = moto; t = 0; } }
        public void Kaku(float akari = 1)
        {
            var u = U[na]; int n = Koma; if (n == 48) { float q = t % 3.7f; if (q > 2.9f && (q < 3.02f || (int)(t / 3.7f) % 3 == 1 && q > 3.16f && q < 3.27f)) n = 96; } float hy = 0;     // 立ち姿は、ときどき まばたき
            if (u.hop > 0) { float c = t * u.fps / 2.4f; if (u.loop || c < 2.2f) hy = -M.Abs(M.Sin(c * M.PI)) * u.hop * (.4f + .6f * bai); }
            float kw = (1 + hy * .016f) * (.2f + .8f * bai); E.Hako(E.fg, M.Floor(x - 15 * kw), M.Floor(y - 1), M.Floor(30 * kw), 3, E.C(0x05040f, .34f)); E.Hako(E.fg, M.Floor(x - 11 * kw), M.Floor(y - 2), M.Floor(22 * kw), 5, E.C(0x05040f, .34f));
            if (kaban && n >= 48 && (n < 64 || n >= 80)) E.D(kabanS, x + (flip ? 20 : -20) * bai, y + 1);
            var s = Eh(n); uint cl = akari >= 1 ? E.SIRO : E.C((int)(255 * akari) << 16 | (int)(255 * akari) << 8 | (int)Math.Min(255, 255 * akari * 1.12f));
            // 立っている時は、息をするように、腰から上だけ 1 点さがる
            if (na == "matu" || na == "kangae" || na == "matukaban") { int kosi = (int)(s.ay - 26 * bai); if (kosi > 8 && kosi < s.h && M.Sin(t * 2.6f) > .25f && !flip) { float X = x - s.ax, Y = y - s.ay; E.Cut(E.fg, s, 0, kosi, s.w, s.h - kosi, X, Y + kosi, cl); E.Cut(E.fg, s, 0, 0, s.w, kosi, X, Y + 1, cl); return; } }
            E.D(E.fg, s, x, y + hy, cl, 0, 0, flip);
        }
    }

    /// <summary>押せる札ひとつ</summary>
    public sealed class Botan { public string id, ji; public float x, y, w = 150, h = 26; public bool aka, yoko; public Func<string> atai; }

    /// <summary>札のならび。キー・マウス・指のどれでも選べる</summary>
    public sealed class Erabu
    {
        public readonly List<Botan> b = new List<Botan>(); public int ima, gyo; float t, osT = -9;      // gyo = 2 列にならべた時の、ひと列の数（0 = ひと列だけ）
        public Erabu Add(string id, string ji, bool aka = false, Func<string> atai = null) { b.Add(new Botan { id = id, ji = ji, aka = aka, atai = atai }); return this; }
        public void Tate(float cx, float y, float w = 150, float h = 26, float ma = 6) { foreach (var q in b) { q.w = w; q.h = h; q.x = cx - w * .5f; q.y = y; y += h + ma; } }
        public void Yoko(float cx, float y, float w = 120, float h = 26, float ma = 10) { float s = b.Count * w + (b.Count - 1) * ma; float x = cx - s * .5f; foreach (var q in b) { q.w = w; q.h = h; q.x = x; q.y = y; x += w + ma; } }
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
                var q = b[i]; bool on = i == ima; float os = on ? t - osT : 9; float y = q.y + (os < .08f ? 2 : on ? M.Floor(M.Sin(t * 5) * 1.1f + .5f) - 1 : 0); string s = q.ji + (q.atai != null ? "　" + q.atai() : "");
                E.Mado(E.Get(on ? "mado_osu2" : "mado_osu"), q.x, y, q.w, q.h, 9, E.A(E.SIRO, a), os < .5f && ((int)(os * 24) & 1) == 0 ? 150 : 0);
                E.FutoNaka(q.x + q.w * .5f, y + M.Floor((q.h - 21) * .5f), s, 0xffffff, on ? 0xffdc84 : 0xb2d8ff, on ? 0x5c0f38 : 0x101a4a, a); if (on) E.D(E.Get("ito1_" + ((int)(t * 8) & 3)), q.x - 9 + M.Sin(t * 6) * 1.5f, y + q.h * .5f - 2, E.A(E.SIRO, a));
            }
        }
    }
}
