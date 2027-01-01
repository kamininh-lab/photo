// ことばの窓、押せる札、字の折り返し
using System;
using System.Collections.Generic;

namespace Haizen
{
    public static class Moji
    {
        /// <summary>幅 w に入るように折る。半角の空白（ことばの切れ目）か、句読点のあとで折る</summary>
        public static string Oru(int f, string s, float w)
        {
            var o = new System.Text.StringBuilder(); string g = ""; foreach (var ku in Kiru(s)) { if (ku == "\n") { o.Append(g.TrimEnd()).Append('\n'); g = ""; continue; } if (E.Haba(f, (g + ku).TrimEnd()) > w && g.Length > 0) { o.Append(g.TrimEnd()).Append('\n'); g = ku.TrimStart(); } else g += ku; while (E.Haba(f, g.TrimEnd()) > w) { int n = g.Length - 1; while (n > 1 && E.Haba(f, g.Substring(0, n)) > w) n--; o.Append(g.Substring(0, n)).Append('\n'); g = g.Substring(n); } } return o.Append(g.TrimEnd()).ToString();
        }
        static IEnumerable<string> Kiru(string s) { int a = 0; for (int i = 0; i < s.Length; i++) { if (s[i] == '\n') { if (i > a) yield return s.Substring(a, i - a); yield return "\n"; a = i + 1; } else if (s[i] == ' ' || (s[i] == '、' || s[i] == '。') && i + 1 < s.Length && s[i + 1] != '」' && s[i + 1] != '』' && s[i + 1] != ' ') { yield return s.Substring(a, i + 1 - a); a = i + 1; } } if (a < s.Length) yield return s.Substring(a); }
    }

    /// <summary>台本の一行。kao = 顔（koe 台所の声、to 戸のむこう、"" なら、ことばのない間で ji は秒）、ev = 起こること</summary>
    public struct Ku { public string kao, ji, ev; public Ku(string kao, string ji, string ev = null) { this.kao = kao; this.ji = ji; this.ev = ev; } }

    /// <summary>ことばの窓。顔、名札、一字ずつ出る字</summary>
    public static class Katari
    {
        public const int KW = 96, KH = 84; static bool Kao(string k) { return k != "koe" && k != "to"; }
        public static string Na(string k) { return k == "koe" ? "台所の 声" : k == "to" ? "戸の むこう" : k[1] == '_' ? k[0] == 'k' ? "紅" : "蒼" : k.StartsWith("hina") ? "ひなた" : k.StartsWith("himari") ? "ひまり" : k.StartsWith("leona") ? "レオナ" : "咲"; }
        static void Nafuda(float x, float y, string s, bool l) { var p = E.Get(l ? "nafuda_a" : "nafuda_h"); float w = E.Haba(12, s) + 22; for (float a = 10; a < w - 14; a += 50) E.Cut(E.fg, p, 10, 0, Math.Min(50, w - 14 - a), 18, x + a, y); E.Cut(E.fg, p, 0, 0, 10, 18, x, y); E.Cut(E.fg, p, 60, 0, 14, 18, x + w - 14, y); E.Moji(12, x + 11, y + 2, s, E.C(0xffffff), 9999, 0, E.C(0x0b0a24)); }
        public static float Takasa { get { return E.VW <= E.VH ? 104 : 74; } }
        public static void Kaku(string kao, string ji, float n, float kuT, float iri, float t)
        {
            bool tate = E.VW <= E.VH, f = Kao(kao); float w = tate ? E.VW - 12 : 616, hh = Takasa, x = M.Floor((E.VW - w) * .5f), y = E.VH - hh - 7, o = M.Floor((1 - M.Out(M.C1(iri / .35f))) * 90), tx = x + 22; E.Mado(E.Get("mado_kaiwa"), x, y + o, w, hh, 11); float nx = tx - 6;
            if (f) { float kx = x + 8, ky = y + o - KH + (tate ? 2 : hh - 6), ha = kuT < .12f ? 2 : 0; E.Mado(E.Get("mado_kaiwa"), kx - 2, ky - 6, KW + 10, KH + 10, 9); E.D(E.Get("kao_" + kao), kx + 3, ky - 1 - ha); if (!tate) { tx = x + KW + 26; nx = tx - 6; } else nx = kx + KW + 14; }
            Nafuda(nx, y + o - 12, Na(kao), kao[0] == 'a'); string s = Moji.Oru(16, ji, tate ? w - 40 : x + w - 24 - tx); E.Moji(16, tx, y + o + (tate ? 20 : 17), s, E.C(0xf4fbff), (int)n, 24, E.C(0x05060f)); if (n >= ji.Length) E.D(E.Get("hana1"), x + w - 22, y + o + hh - 16 - M.Abs(M.Sin(t * 4)) * 3);
        }
        public static void Tobasu() { E.Moji(12, E.VW - 66, 8, "とばす", E.C(0xffffff, .9f), 9999, 0, E.C(0x1a0a24, .8f)); E.D(E.Get("ic_next"), E.VW - 16, 15, E.C(0xffffff, .9f)); }
        public static bool TobuOsu(Te te) { return te.yasumi || te.modoru || te.osu && te.x > E.VW - 74 && te.y < 30; }
        public static void Okuru(ref float n, string ji, string kao, float dt, IPage pg) { float mae = n; n += dt * 29; if (n < ji.Length && (int)mae != (int)n && (int)n % 2 == 0 && kao != "") pg.Oto("moji", kao[0] == 'k' && kao != "koe" ? 2 : kao[0] == 'a' ? -1 : kao == "koe" ? -7 : 4, .5f, 0, 0); }
    }

    /// <summary>押せる札ひとつ</summary>
    public sealed class Botan { public string id, ji; public float x, y, w = 150, h = 26; public Func<string> atai; public bool In(Te t) { return t.x >= x && t.x < x + w && t.y >= y && t.y < y + h; } }

    /// <summary>札のならび。キー・マウス・指のどれでも選べる</summary>
    public sealed class Erabu
    {
        public readonly List<Botan> b = new List<Botan>(); public int ima; float t, osT = -9;
        public Erabu Add(string id, string ji, Func<string> atai = null) { b.Add(new Botan { id = id, ji = ji, atai = atai }); return this; }
        public void Tate(float cx, float y, float w = 150, float h = 26, float ma = 6) { foreach (var q in b) { q.w = w; q.h = h; q.x = cx - w * .5f; q.y = y; y += h + ma; } }
        public void Yoko(float cx, float y, float w = 120, float h = 26, float ma = 10) { float s = b.Count * w + (b.Count - 1) * ma, x = cx - s * .5f; foreach (var q in b) { q.w = w; q.h = h; q.x = x; q.y = y; x += w + ma; } }
        public string Susumu(float dt, ref Te te, IPage pg)
        {
            t += dt; if (b.Count == 0) return null; int o = ima; if (te.ueOsu || te.hidariOsu) ima = (ima + b.Count - 1) % b.Count; if (te.sitaOsu || te.migiOsu) ima = (ima + 1) % b.Count;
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
