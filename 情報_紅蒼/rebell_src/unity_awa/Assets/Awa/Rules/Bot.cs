// 自動の遊び手。解けるか、玉の数がちょうどよいかを見る
using System;
using System.Collections.Generic;

namespace Awa
{
    public static class Bot
    {
        public struct Te { public float a; public int te; public double v; }      // te：0 そのまま、1 入れかえる、2 泥を使う
        /// <summary>一手の値うち：ほどけた数、落ちた数、あとに残る形</summary>
        static double Atai(Shoubu g, Uti u)
        {
            double v = u.hodoke.Count * 1.0 + (u.oti.Count + u.sioOti.Count) * 2.4 + u.sina.Count * 1.5; if (u.kati == Kati.Kati) return 1000 + g.nokori; if (u.kati != Kati.Tuzuku) return -1000; foreach (int c in u.otiIro) if (c == Ban.KANE) v += 2; foreach (int c in u.sioOtiIro) if (c == Ban.KANE) v += 2; if (u.iro == Ban.KURO) v -= 5.5;
            if (u.hodoke.Count == 0) { int n = g.ban.Onaji(u.at).Count; v += n == 2 ? .7 : -.4; v -= u.at.r * .08; }
            return v;
        }
        public static void Motu(Shoubu h, int te) { if (te == 1) h.Irekae(); else if (te == 2 && !h.doroTe) h.Doro(); }
        /// <summary>黒糖は、いつも 0 番（線をさかさまにする目）に渡す</summary>
        static Uti Utu(Shoubu h, float a) { var m = h.Tadoru(a); if (!m.ok) return null; var u = h.Tomaru(m); if (h.matu) h.Watasu(0); return u; }
        static List<Te> Miru(Shoubu g, float step, int keep)
        {
            var o = new List<Te>(); var seen = new HashSet<int>();
            for (int s = 0; s < 3; s++)
            {
                if (g.doroTe && s != 0 || s == 1 && (g.nokori < 2 || g.ima == g.tugi || g.ki > 2) || s == 2 && g.doro <= 0) continue;
                for (float a = -78; a <= 78; a += step)
                {
                    var h = g.Copy(); Motu(h, s); float r = a * (float)Math.PI / 180; var m = h.Tadoru(r); if (!m.ok) continue; int id = m.to.r * 100 + m.to.c + s * 10000; if (!seen.Add(id)) continue; var u = h.Tomaru(m); if (h.matu) h.Watasu(0); o.Add(new Te { a = r, te = s, v = Atai(h, u) - (s == 1 ? .15 : 0) });
                }
            }
            o.Sort((p, q) => q.v.CompareTo(p.v)); if (o.Count > keep) o.RemoveRange(keep, o.Count - keep); return o;
        }
        static double Saki(Shoubu g, int depth, float step, int keep, out Te best)
        {
            best = default(Te); double b = -1e9;
            foreach (var t in Miru(g, step, keep)) { double v = t.v; if (depth > 1) { var h = g.Copy(); Motu(h, t.te); var u = Utu(h, t.a); if (u != null && h.kati == Kati.Tuzuku) { Te x; v = Atai(h, u) + .92 * Saki(h, depth - 1, step, keep, out x); } } if (v > b) { b = v; best = t; } }
            return b;
        }
        /// <summary>いまの形から、いちばんよい一手</summary>
        public static Te Itte(Shoubu g, int depth) { Te t; Saki(g, depth, 2f, 8, out t); return t; }
        /// <summary>一局。depth = 何手先まで読むか、bure = ねらいのぶれ（度）、sekkati = 2 番目以下の手を選ぶ割合、byou = 一発にかける秒（巻き取り機の面）</summary>
        public static Shoubu Asobu(Men m, int depth, float bure, float sekkati, int seed, float step = 1.5f, int keep = 10, List<string> log = null, float byou = 2.2f, bool tasuke = false, bool yofuke = false)
        {
            var g = new Shoubu(m, tasuke, yofuke); var r = new Random(seed);
            while (g.kati == Kati.Tuzuku && g.tama < 200)
            {
                if (g.ki == 3) g.Saigo(); if (g.ki > 0) { float w = byou * (float)(.7 + .6 * r.NextDouble()); for (float s = 0; s < w; s += .05f) g.Susumu(.05f); if (g.kati != Kati.Tuzuku) break; }
                Te t; Saki(g, depth, step, keep, out t); if (sekkati > 0 && r.NextDouble() < sekkati) { var l = Miru(g, 3f, 8); if (l.Count > 0) t = l[r.Next(l.Count)]; }
                Motu(g, t.te); float a = t.a + (float)((r.NextDouble() + r.NextDouble() - 1) * bure * Math.PI / 180); if (g.Uso && g.ki == 0 && bure > 0 && r.NextDouble() < .25) a = -a; if (g.Kesu && bure > 0) a += (float)((r.NextDouble() - .5) * bure * 3 * Math.PI / 180); var p = g.Tadoru(a); if (!p.ok) continue; int c = g.Te; var u = g.Tomaru(p); if (g.matu) g.Watasu(0);
                if (log != null) log.Add((t.a * 57.3f).ToString("0") + (t.te == 1 ? "入" : t.te == 2 ? "泥" : "") + (p.kabe > 0 ? "壁" + p.kabe : "") + " 色" + c + " ほ" + u.hodoke.Count + " 落" + u.oti.Count + (u.sioMuki != 0 ? " 潮" + (u.sioMuki > 0 ? "→" : "←") + "落" + u.sioOti.Count : "") + " 段" + g.nuno.Count + " 残" + g.nokori + (u.hiraku[0] ? " 目" : "") + (u.hiraku[1] ? " 消" : "") + (u.sina.Count > 0 ? " 品" : "") + (g.ki > 0 ? " 機" + g.ki + " 下" + (int)g.ban.Soko() : ""));
            }
            return g;
        }
    }
}
