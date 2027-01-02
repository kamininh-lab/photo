// ことばの窓、押せる札、字の折り返し、場面の進み方（順に起こる事を、上から書くための仕組み）
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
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

    /// <summary>順に起こる事。yield return 秒、ほかの列、null（1 こま）</summary>
    public sealed class Nagare
    {
        readonly Stack<IEnumerator> s = new Stack<IEnumerator>(); float mati; public bool Owari { get { return s.Count == 0; } } public void Hajime(IEnumerator e) { s.Clear(); mati = 0; s.Push(e); } public void Tomeru() { s.Clear(); }
        public void Susumu(float dt) { mati -= dt; int k = 0; while (s.Count > 0 && mati <= 0 && k++ < 64) { var e = s.Peek(); if (!e.MoveNext()) { if (s.Count > 0 && s.Peek() == e) s.Pop(); continue; } var c = e.Current; if (c == null) return; if (c is IEnumerator) { s.Push((IEnumerator)c); continue; } mati = Math.Max(0, mati) + Convert.ToSingle(c); if (mati <= 0) return; } }
    }

    /// <summary>ことば一つ。kao = 顔の絵（k_smile など）か、話す人の名</summary>
    public struct Ku { public string kao, ji; public Ku(string kao, string ji) { this.kao = kao; this.ji = ji; } }

    public static class Katari
    {
        public const int KW = 96, KH = 84; static Ku ima; static float n, t, iri; static bool aru, oku; static Erabu era; static string toi, kami, kamiNa; static float kamiT; public static bool Aru { get { return aru || era != null || kami != null; } } public static IPage pg;
        /// <summary>いま話している人（札が出ていなければ null）</summary>
        public static string Ima { get { return aru ? ima.kao : null; } }
        /// <summary>会話をとばしているか。選ぶ所に来ると止まる</summary>
        public static bool tobasu; static float aki;      // aki = 会話がとだえている長さ
        static bool Kao(string k) { return k.Length > 2 && k[1] == '_' && "kash".IndexOf(k[0]) >= 0; } static string Na(string k) { return Kao(k) ? k[0] == 'k' ? "紅" : k[0] == 'a' ? "蒼" : k[0] == 's' ? "大倉" : "ひなた" : k; }
        /// <summary>いま話している人（四人は k a s h の頭文字、ほかは名）、四人の時の顔、字が出ている途中か</summary>
        public static string Dare { get { return aru ? Kao(ima.kao) ? ima.kao.Substring(0, 1) : ima.kao : ""; } } public static string Kaotuki { get { return aru && Kao(ima.kao) ? ima.kao.Substring(2) : ""; } } public static bool Syaberu { get { return aru && n < ima.ji.Length; } }
        public static void Kesu() { aru = false; era = null; kami = null; iri = 0; }
        /// <summary>つづけて話す</summary>
        public static IEnumerator Hanasu(params string[] s) { for (int i = 0; i + 1 < s.Length; i += 2) { ima = new Ku(s[i], s[i + 1]); n = t = 0; aru = true; oku = false; while (!oku) yield return null; } aru = false; iri = 0; }
        public static int kotae; public static IEnumerator Erabu(string q, params string[] s) { tobasu = false; toi = q; era = new Erabu(); for (int i = 0; i < s.Length; i++) era.Add(i.ToString(), s[i]); kotae = -1; while (kotae < 0) yield return null; era = null; }
        /// <summary>紙に書いた物を読む（布告、日誌）</summary>
        public static IEnumerator Yomu(string na, string s) { kamiNa = na; kami = s; kamiT = 0; oku = false; pg.Oto("kami", 0, .8f, 0, 0); while (!oku) yield return null; kami = null; }
        public static bool Susumu(float dt, ref Te te)
        {
            if (aru || kami != null) aki = 0; else if ((aki += dt) > 2.2f) tobasu = false; if (era != null) { Narabe(); var r = era.Susumu(dt, ref te, pg); if (r != null) kotae = int.Parse(r); return true; } if (aru || kami != null) { if (te.kaeru || te.osu && InT(te)) { tobasu = !tobasu; pg.Oto("erabu", 5, .8f, 0, 0); return true; } }
            if (kami != null) { kamiT += dt; if (kamiT > (tobasu ? .1f : .5f) && (tobasu || te.osu || te.kettei || te.modoru)) { oku = true; pg.Oto("okuru", -3, .7f, 0, 0); } return true; }
            if (!aru) return false; t += dt; iri += dt; if (tobasu) { n = 999; if (t > .045f) oku = true; return true; } float mae = n; n += dt * 32; if (n < ima.ji.Length && (int)mae != (int)n && (int)n % 2 == 0) pg.Oto("moji", Takasa(ima.kao), .5f, 0, 0);
            if (t > .12f && (te.osu || te.kettei || te.modoru)) { if (n < ima.ji.Length) n = 999; else { oku = true; pg.Oto("okuru", 0, .6f, 0, 0); } } return true;
        }
        /// <summary>声の高さ。人ごとに変える</summary>
        static float Takasa(string k) { if (Kao(k)) return k[0] == 'k' ? 2 : k[0] == 'a' ? -1 : k[0] == 's' ? 4 : 5; switch (k) { case "灯守": return -14; case "漁師": return -10; case "数えている子": case "孫": return 8; case "澪": return 1; case "若い母親": case "町の女の人": return 0; case "町の書記": return -4; case "荷運びの人": case "夜回りのおじさん": return -9; case "釣りの少年": return 4; default: return -5; } }
        static bool InT(Te te) { bool tate = E.VW <= E.VH; return te.x > E.VW - (tate ? 74 : 106) && te.x < E.VW - (tate ? 0 : 38) && te.y < (tate ? 84 : 34) && te.y > (tate ? 44 : 0); }
        static void Narabe() { bool tate = E.VW <= E.VH; int k = era.b.Count; era.Tate(E.VW * .5f, E.VH - (tate ? 190 : 132) - (k - 2) * 38, M.Min(E.VW - 40, 300), 30, 8); }
        public static void Kaku()
        {
            if (era != null) { Narabe(); E.Naka(16, E.VW * .5f, era.b[0].y - 30, toi, E.C(0xfff4dc), E.C(0x05060f)); era.Kaku(); return; } if (kami != null) { Kami_(); return; } if (!aru) return; bool tate = E.VW <= E.VH, f = Kao(ima.kao); float w = tate ? E.VW - 12 : 600, hh = tate ? 110 : 78, x = M.Floor((E.VW - w) * .5f), y = E.VH - hh - 8 + M.Floor((1 - M.Out(iri / .25f)) * 100), tx = x + 22, nx = tx - 8; E.Mado(E.Get("mado_kuro"), x, y, w, hh, 13);
            if (f) { float kx = x + 9, ky = y - KH + (tate ? 4 : hh - 9), o = t < .1f ? 2 : 0; E.Mado(E.Get("mado_kuro"), kx - 5, ky - 5, KW + 10, KH + 10, 13); E.D(E.Get("kao_" + ima.kao), kx, ky - o); E.Hako(kx, ky - o, KW, 1, E.C(0xc9a45c)); E.Hako(kx, ky + KH - 1 - o, KW, 1, E.C(0xc9a45c)); if (!tate) { tx = x + KW + 28; nx = tx - 8; } else nx = kx + KW + 14; }
            string na = Na(ima.kao); float nw = E.Haba(12, na) + 24; E.Mado(E.Get("mado_" + (!f ? "kuro" : ima.kao[0] == 'k' ? "era" : ima.kao[0] == 'a' ? "ao" : ima.kao[0] == 's' ? "mizu" : "ki")), nx, y - 11, nw, 22, 9); E.Moji(12, nx + 12, y - 6, na, E.C(0xfff4dc)); E.Moji(16, tx, y + (tate ? 24 : 19), Moji.Oru(16, ima.ji, x + w - 20 - tx), E.C(0xf8f4ea), (int)n, 23, E.C(0x05060f));
            if (n >= ima.ji.Length) E.Tri(x + w - 20, y + hh - 9 + M.Floor(M.Sin(t * 6) * 1.5f), E.C(0x5a4428), E.C(0xffe2a0)); if (t > .4f || tobasu) Tobasi();
        }
        static void Tobasi() { bool tate = E.VW <= E.VH; float y = tate ? 46 : 9, x = E.VW - (tate ? 66 : 98); E.Mado(E.Get(tobasu ? "mado_era" : "mado_usu"), x, y, 58, 22, 9); E.Moji(12, x + 9, y + 5, tobasu ? "とばし中" : "とばす", E.C(0xfff4dc, tobasu ? 1 : .8f), 9999, 0, E.C(0x05060f, .8f)); }
        static void Kami_()
        {
            string s = Moji.Oru(16, kami, M.Min(E.VW - 84, 400)); int g = s.Split('\n').Length; float w = M.Max(230, E.Haba(16, s) + 62), h = g * 25 + 62, x = M.Floor((E.VW - w) * .5f), k = M.Out(kamiT / .3f), y = M.Floor((E.VH - h) * .46f + (1 - k) * 40); E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .45f * k)); E.Mado(E.Get("mado_kami"), x, y, w, h, 11, E.C(0xffffff, k)); E.Moji(12, x + 24, y + 15, kamiNa, E.C(0x9a5a34, k)); E.Hako(x + 22, y + 32, w - 44, 1, E.C(0xc8a880, k)); E.Moji(16, x + 30, y + 41, s, E.C(0x3a2c28, k), (int)(kamiT * 60), 25); if (kamiT > .8f) E.Tri(x + w - 24, y + h - 12 + M.Floor(M.Sin(kamiT * 6) * 1.5f), E.C(0x5a4428), E.C(0xc98a48)); if (kamiT > .4f) Tobasi();
        }
    }

    /// <summary>押せる札ひとつ</summary>
    public sealed class Botan { public string id, ji; public float x, y, w = 150, h = 26; public Func<string> atai; public bool In(Te t) { return t.x >= x && t.x < x + w && t.y >= y && t.y < y + h; } }

    /// <summary>札のならび。キー・マウス・指のどれでも選べる</summary>
    public sealed class Erabu
    {
        public readonly List<Botan> b = new List<Botan>(); public int ima; float t, osT = -9; public int Kazu { get { return b.Count; } }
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
                E.Mado(E.Get(on ? "mado_era" : "mado_kuro"), q.x, y, q.w, q.h, 9, E.A(E.SIRO, a), os < .5f && ((int)(os * 24) & 1) == 0 ? 150 : 0);
                E.FutoNaka(q.x + q.w * .5f, y + M.Floor((q.h - 21) * .5f), s, 0xffffff, on ? 0xffe4b0 : 0xe8dcc0, on ? 0x4a1028 : 0x0a0e22, a); if (on) E.D(E.Get("hikari8"), q.x - 1, y + q.h * .5f, E.C(0xffd890, a), 255);
            }
        }
    }
}
