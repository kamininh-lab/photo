// 夜の茶花の町。面の形から、道・石垣・家・草木をならべる。通った道には花びらが積もり、花をとどけた家は灯りを消す
using System;
using System.Collections.Generic;

namespace Todoke
{
    public sealed class Mati
    {
        public const int TW = 44, TH = 40; public readonly Men m; public float ox, oy, t, asa; public readonly float[] kie, hm; public readonly bool[] usu; public float sio = 1;      // kie = 家の灯り（1 = ついている）、hm = 花びらの積もりぐあい、sio = 潮の引きぐあい（1 = 引いた）
        readonly string q; readonly Sp ji, suna, hiku; readonly Sp[] isi, mizu, hana; readonly Sp[][] heri = new Sp[4][], ie = new Sp[2][], oo = new Sp[2][]; readonly Sp[] kado = new Sp[4]; readonly Dictionary<string, Sp> S = new Dictionary<string, Sp>(); readonly int[] to;
        Sp G(string n) { Sp s; if (!S.TryGetValue(n, out s)) S[n] = s = E.Get(q + n); return s; }
        public Mati(Men m)
        {
            this.m = m; q = m.asa ? "a_" : "y_"; ji = G("ji"); suna = G("suna"); hiku = G("hiku"); isi = E.Retu(q + "isi", 4); mizu = E.Retu(q + "mizu", 4); hana = E.Retu(q + "hm", 4); for (int i = 0; i < 4; i++) { heri[i] = E.Retu(q + "heri" + "urdl"[i], 2); kado[i] = G("kado" + (i == 0 ? "ur" : i == 1 ? "dr" : i == 2 ? "dl" : "ul")); }
            ie[0] = E.Retu(q + "ie", 5); ie[1] = E.Retu(q + "iem", 5); oo[0] = E.Retu(q + "oo", 3); oo[1] = E.Retu(q + "oom", 3); int n = m.w * m.h; kie = new float[n]; hm = new float[n]; usu = new bool[n]; to = new int[n + m.w]; foreach (int i in m.toguti) { kie[i] = 1; to[i] = 1; }
        }
        public float CX(int i) { return ox + i % m.w * TW + TW / 2; } public float CY(int i) { return oy + i / m.w * TH + TH / 2; } public float AY(int i) { return CY(i) + 9; }      // AY = 足もと
        /// <summary>画面の点の、ますの番号。外なら -1</summary>
        public int Masu(float x, float y) { int a = (int)M.Floor((x - ox) / TW), b = (int)M.Floor((y - oy) / TH); return a < 0 || b < 0 || a >= m.w || b >= m.h ? -1 : b * m.w + a; }
        bool Uti(int x, int y) { return x >= 0 && y >= 0 && x < m.w && y < m.h; } bool Miti(int x, int y) { return Uti(x, y) && m.Ji(y * m.w + x) != '#'; }
        uint H(int x, int y, int k = 0) { uint h = (uint)(x * 374761393 + y * 668265263 + m.no * 1274126177 + k * 69069); h = (h ^ h >> 13) * 1274126177u; return h ^ h >> 16; }
        bool Ooki(int x, int y) { if (((y % 2) + 2) % 2 != 0 || ((x % 3) + 3) % 3 != 0 || H(x, y, 5) % 10 > 6) return false; for (int j = -2; j <= 1; j++) for (int i = -1; i <= 2; i++) if (x + i >= (j == 1 ? 0 : -1) && x + i <= m.w - (j == 1 ? 1 : 0) && y + j >= -1 && y + j <= m.h) return false; return true; }
        public void Susumu(float dt) { t += dt; }

        static void Kiru(Sp s, int a, int b, float x, float y) { E.Cut(E.bg, s, a * TW, b * TH, TW, TH, x, y); }
        public void Kaku()
        {
            int x0 = (int)M.Floor(-ox / TW), x1 = (int)M.Floor((E.VW - ox) / TW), y0 = (int)M.Floor(-oy / TH), y1 = (int)M.Floor((E.VH - oy) / TH) + 2; ox = M.Floor(ox); oy = M.Floor(oy);
            for (float y = oy + M.Floor(y0 / 5f) * 200; y < E.VH; y += 200) for (float x = ox + M.Floor(x0 / 5f) * 220; x < E.VW; x += 220) E.D(E.bg, ji, x, y);
            // 道
            for (int j = 0; j < m.h; j++) for (int i = 0; i < m.w; i++)
                {
                    if (!Miti(i, j)) continue; int k = j * m.w + i; char c = m.Ji(k); float x = ox + i * TW, y = oy + j * TH; if (c == '~') { Kiru(hiku, 0, 0, x, y); if (sio < 1) { E.D(E.bg, mizu[(int)(t * 4 + i) & 3], x, y, E.C(0xffffff, 1 - sio)); } } else Kiru(suna, i % 5, j % 5, x, y);
                    if (c != '~' && c != '=') E.D(E.bg, isi[H(i, j) & 3], x, y); else if (c == '~' && sio > 0) E.D(E.bg, isi[H(i, j) & 3], x, y, E.C(0xa8d4e4, .55f * sio));
                    for (int d = 0; d < 4; d++) if (!Miti(i + Ban.DX[d], j + Ban.DY[d])) { var s = heri[d][H(i, j, d) & 1]; E.D(E.bg, s, x, y); }
                    for (int d = 0; d < 4; d++) { int a = d < 2 ? 1 : -1, b = d == 1 || d == 2 ? 1 : -1; if (Miti(i + a, j) && Miti(i, j + b) && !Miti(i + a, j + b)) E.D(E.bg, kado[d], x, y); }
                    if (hm[k] > 0) { float h = hm[k]; if (asa < .5f) E.Hako(E.bg, x + 4, y + 4, TW - 8, TH - 8, E.C(0x8c1a3c, .30f * h)); E.D(E.bg, hana[H(i, j, 9) & 3], x, y, E.C(0xffffff, h)); }
                }
            // 物：奥から手前へ
            for (int j = Math.Min(-1, y0); j <= Math.Max(m.h, y1); j++) for (int i = x0 - 1; i <= x1 + 1; i++)
                {
                    float x = ox + i * TW + TW / 2, y = oy + j * TH + TH - 1; int k = j * m.w + i; if (Uti(i, j) && m.Ji(k) != '#') { char c = m.Ji(k); if (c == '=') E.D(E.bg, G("kaki"), x, y - 1); else if (c == 'a' || c == 'b') E.D(E.bg, G("ne" + (c - 'a')), x, y); else if (k == m.G && !m.asa) E.D(E.bg, G(mon ? "mon1" : "mon0"), x, y); continue; }
                    bool door = Uti(i, j + 1) && to[(j + 1) * m.w + i] == 1; if (door) { int z = (int)(H(i, j, 1) % 5), g = (j + 1) * m.w + i; E.D(E.bg, ie[0][z], x, y); if (kie[g] > 0) { E.D(E.bg, ie[1][z], x, y, E.C(0xffffff, kie[g])); Tubu.Akari(E.hikari, x, y - 14, 62, E.C(0xc07030, .62f * kie[g])); Tubu.Akari(E.hikari, x, y + 12, 36, E.C(0xa86028, .5f * kie[g])); } continue; }
                    if (m.asa && Uti(i, j) && j % 2 == 1) { int z = (int)(H(i, j, 1) % 5); E.D(E.bg, ie[0][z], x, y); continue; }
                    if (Ooki(i, j)) { int z = (int)(H(i, j, 6) % 3); E.D(E.bg, oo[0][z], x + TW / 2, y); if (!m.asa && !kesu) { E.D(E.bg, oo[1][z], x + TW / 2, y, E.C(0xc8c0c8)); Tubu.Akari(E.hikari, x + TW / 2, y - 30, 60, E.C(0x90582c, .5f)); } continue; }
                    if (Ooki(i - 1, j) || Ooki(i, j + 1) || Ooki(i - 1, j + 1)) continue; bool hikui = Miti(i, j - 1), naka = Uti(i, j); uint r = H(i, j, 2) % 20; string n = hikui ? r < 9 ? "ike" + r % 3 : r < 12 ? "ido" : r < 14 ? "fune" : r < 17 ? "ike" + r % 3 : null : naka ? r < 7 ? "fuku" + r % 3 : r < 10 ? "basho" + r % 2 : r < 13 ? "gaju" + r % 2 : r < 17 ? "ike" + r % 3 : "ido" : r < 6 ? "fuku" + r % 3 : r < 9 ? "gaju" + r % 2 : r < 11 ? "basho" + r % 2 : r < 14 ? "ike" + r % 3 : null; if (n == null) continue; E.D(E.bg, G(n), x + (naka ? 0 : H(i, j, 3) % 13 - 6f), y - (naka ? 2 : H(i, j, 4) % 9));
                }
            // 光：月あかりと、町のはずれの暗さ
            E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.Mix(0x6e7284, 0x848080, asa)); if (asa < 1) { float w = m.w * TW, h = m.h * TH; Tubu.Akari(E.hikari, ox + w * .5f, oy + h * .5f, Math.Max(w, h) * .85f, E.C(0x202838, 1 - asa)); }
        }
        public bool mon, kesu;      // mon = 門があいた、kesu = 町はずれの家も、灯りを消した
    }
}
