// 絵を出す道具。四角の列（Kami）に点を足していくだけ。Unity も、クラウドの下見も、この列を見て描く
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Waka
{
    /// <summary>四角の角。c = 色（r,g,b,a の順に下の桁から）、k = 光の足し（0〜255）| 白く光る（0〜255）&lt;&lt;8 | 絵の紙の番号&lt;&lt;16</summary>
    public struct Ten { public float x, y, u, v; public uint c, k; }

    public sealed class Kami
    {
        public Ten[] t = new Ten[16384]; public int n;
        public void Clear() { n = 0; }
        public void Need(int m) { if (n + m > t.Length) Array.Resize(ref t, t.Length * 2); }
    }

    /// <summary>絵ひとつ。p = 紙、(x, y, w, h) = 紙の中の場所、(ax, ay) = 置く時の基準</summary>
    public sealed class Sp { public string na; public int p, x, y, w, h; public float ax, ay; }
    public sealed class Ji { public int x, y, w, h, ox, oy, adv; }

    public static class E
    {
        public static readonly Dictionary<string, Sp> S = new Dictionary<string, Sp>(1024); static readonly Dictionary<int, Ji> G16 = new Dictionary<int, Ji>(1024), G12 = new Dictionary<int, Ji>(1024); static readonly Dictionary<string, int> ADV = new Dictionary<string, int>();
        public static readonly float[] PW = { 2048, 2048, 2048 }, PH = { 2048, 2048, 2048 };
        public static readonly Kami bg = new Kami(), hikari = new Kami(), fg = new Kami();
        public static float VW = 640, VH = 360, dx, dy;      // 画面の広さと、ゆれ
        static Sp ten; public const uint SIRO = 0xffffffffu;

        public static void Load(string txt)
        {
            S.Clear(); G16.Clear(); G12.Clear(); ADV.Clear(); var I = CultureInfo.InvariantCulture;
            foreach (var l in txt.Split('\n'))
            {
                var a = l.TrimEnd('\r').Split(' '); if (a[0] == "S") S[a[1]] = new Sp { na = a[1], p = int.Parse(a[2], I), x = int.Parse(a[3], I), y = int.Parse(a[4], I), w = int.Parse(a[5], I), h = int.Parse(a[6], I), ax = float.Parse(a[7], I), ay = float.Parse(a[8], I) };
                else if (a[0] == "G") (a[1] == "16" ? G16 : G12)[int.Parse(a[2], I)] = new Ji { x = int.Parse(a[3], I), y = int.Parse(a[4], I), w = int.Parse(a[5], I), h = int.Parse(a[6], I), ox = int.Parse(a[7], I), oy = int.Parse(a[8], I), adv = int.Parse(a[9], I) };
                else if (a[0] == "D") ADV[a[1] + a[2]] = int.Parse(a[3], I);
                else if (a[0] == "P") { PW[int.Parse(a[1], I)] = int.Parse(a[2], I); PH[int.Parse(a[1], I)] = int.Parse(a[3], I); }
            }
            ten = S["ten"];
        }
        public static Sp Get(string n) { Sp s; if (S.TryGetValue(n, out s)) return s; throw new Exception("絵が無い " + n); }
        public static Sp[] Retu(string n, int k) { var o = new Sp[k]; for (int i = 0; i < k; i++) o[i] = Get(n + i); return o; }

        public static uint C(int rgb, float a = 1) { return (uint)((rgb >> 16) & 255 | (rgb >> 8 & 255) << 8 | (rgb & 255) << 16) | (uint)(M.Clamp(a, 0, 1) * 255 + .5f) << 24; }
        public static uint A(uint c, float a) { return c & 0xffffffu | (uint)((c >> 24) * M.Clamp(a, 0, 1) + .5f) << 24; }
        public static uint Mix(int a, int b, float t) { int r = (int)M.Lerp(a >> 16 & 255, b >> 16 & 255, t), g = (int)M.Lerp(a >> 8 & 255, b >> 8 & 255, t), l = (int)M.Lerp(a & 255, b & 255, t); return C(r << 16 | g << 8 | l); }
        static uint K(int add, int flash, int p) { return (uint)(add & 255) | (uint)(flash & 255) << 8 | (uint)p << 16; }

        static void Q(Kami k, Sp s, float x0, float y0, float x1, float y1, float sx, float sy, float sw, float sh, uint c, uint q, bool flip)
        {
            k.Need(4); float u0 = sx / PW[s.p], v0 = sy / PH[s.p], u1 = (sx + sw) / PW[s.p], v1 = (sy + sh) / PH[s.p]; if (flip) { float t = u0; u0 = u1; u1 = t; } x0 += dx; x1 += dx; y0 += dy; y1 += dy; var a = k.t; int n = k.n;
            a[n].x = x0; a[n].y = y0; a[n].u = u0; a[n].v = v0; a[n].c = c; a[n].k = q; n++; a[n].x = x1; a[n].y = y0; a[n].u = u1; a[n].v = v0; a[n].c = c; a[n].k = q; n++; a[n].x = x1; a[n].y = y1; a[n].u = u1; a[n].v = v1; a[n].c = c; a[n].k = q; n++; a[n].x = x0; a[n].y = y1; a[n].u = u0; a[n].v = v1; a[n].c = c; a[n].k = q; k.n = n + 1;
        }
        /// <summary>絵を、点の位置にそろえて置く</summary>
        public static void D(Kami k, Sp s, float x, float y, uint c = SIRO, int add = 0, int flash = 0, bool flip = false) { if (c >> 24 == 0) return; float X = M.Floor((flip ? x + s.ax - s.w : x - s.ax) + .5f), Y = M.Floor(y - s.ay + .5f); if (X > VW + 8 || Y > VH + 8 || X + s.w < -8 || Y + s.h < -8) return; Q(k, s, X, Y, X + s.w, Y + s.h, s.x, s.y, s.w, s.h, c, K(add, flash, s.p), flip); }
        public static void D(Sp s, float x, float y, uint c = SIRO, int add = 0, int flash = 0, bool flip = false) { D(fg, s, x, y, c, add, flash, flip); }
        /// <summary>のばす・回す</summary>
        public static void X(Kami k, Sp s, float x, float y, float sx, float sy, float rot = 0, uint c = SIRO, int add = 0, int flash = 0)
        {
            if (c >> 24 == 0) return; k.Need(4); float l = -s.ax * sx, t = -s.ay * sy, r = l + s.w * sx, b = t + s.h * sy, co = M.Cos(rot), si = M.Sin(rot); var a = k.t; int n = k.n; uint q = K(add, flash, s.p); float u0 = s.x / PW[s.p], v0 = s.y / PH[s.p], u1 = (s.x + s.w) / PW[s.p], v1 = (s.y + s.h) / PH[s.p]; x += dx; y += dy;
            for (int i = 0; i < 4; i++) { float px = i == 1 || i == 2 ? r : l, py = i >= 2 ? b : t; a[n].x = x + px * co - py * si; a[n].y = y + px * si + py * co; a[n].u = i == 1 || i == 2 ? u1 : u0; a[n].v = i >= 2 ? v1 : v0; a[n].c = c; a[n].k = q; n++; } k.n = n;
        }
        public static void X(Sp s, float x, float y, float sx, float sy, float rot = 0, uint c = SIRO, int add = 0, int flash = 0) { X(fg, s, x, y, sx, sy, rot, c, add, flash); }
        /// <summary>絵の一部だけを出す。(sx, sy, sw, sh) は絵の中の場所</summary>
        public static void Cut(Kami k, Sp s, float sx, float sy, float sw, float sh, float x, float y, uint c = SIRO, int add = 0, int flash = 0) { x = M.Floor(x + .5f); y = M.Floor(y + .5f); Q(k, s, x, y, x + sw, y + sh, s.x + sx, s.y + sy, sw, sh, c, K(add, flash, s.p), false); }
        /// <summary>絵の一部。(px, py, w, h) は、もとの大きな絵の中の場所（まわりを切りおとした絵でも、もとの場所で言える）</summary>
        public static void CutE(Kami k, Sp s, float px, float py, float w, float h, float x, float y, uint c = SIRO) { float x0 = Math.Max(px, -s.ax), y0 = Math.Max(py, -s.ay), x1 = Math.Min(px + w, s.w - s.ax), y1 = Math.Min(py + h, s.h - s.ay); if (x1 <= x0 || y1 <= y0) return; Cut(k, s, x0 + s.ax, y0 + s.ay, x1 - x0, y1 - y0, x + x0 - px, y + y0 - py, c); }
        /// <summary>左右を x0〜x1 で切って置く（台のはしから出入りする泡）</summary>
        public static void Hasi(Sp s, float x, float y, float x0, float x1, uint c = SIRO, int add = 0, int flash = 0) { float X = M.Floor(x - s.ax + .5f), Y = M.Floor(y - s.ay + .5f), a = Math.Max(X, x0), b = Math.Min(X + s.w, x1); if (b <= a) return; Cut(fg, s, a - X, 0, b - a, s.h, a, Y, c, add, flash); }
        public static void Hako(Kami k, float x, float y, float w, float h, uint c, int add = 0) { if (c >> 24 == 0) return; Q(k, ten, x, y, x + w, y + h, ten.x + 1, ten.y + 1, 2, 2, c, K(add, 0, ten.p), false); }
        public static void Hako(float x, float y, float w, float h, uint c, int add = 0) { Hako(fg, x, y, w, h, c, add); }
        public static void Sen(Kami k, float x0, float y0, float x1, float y1, float w, uint c, int add = 0)
        {
            float ex = x1 - x0, ey = y1 - y0, l = M.Sqrt(ex * ex + ey * ey); if (l < .01f) return; float nx = -ey / l * w * .5f, ny = ex / l * w * .5f; k.Need(4); var a = k.t; int n = k.n; uint q = K(add, 0, ten.p); float u = (ten.x + 2) / PW[ten.p], v = (ten.y + 2) / PH[ten.p];
            for (int i = 0; i < 4; i++) { a[n].x = (i == 0 || i == 3 ? x0 : x1) + (i < 2 ? nx : -nx) + dx; a[n].y = (i == 0 || i == 3 ? y0 : y1) + (i < 2 ? ny : -ny) + dy; a[n].u = u; a[n].v = v; a[n].c = c; a[n].k = q; n++; } k.n = n;
        }
        /// <summary>下をさす矢じり。(x, y) = さき</summary>
        public static void Tri(float x, float y, uint fuchi, uint naka) { for (int p = 0; p < 2; p++) for (int i = 0; i < 10 - p * 2; i++) Hako(x - i - (p == 0 ? 1 : 0), y - i - (p == 0 ? -1 : 2), i * 2 + (p == 0 ? 3 : 1), 1, p == 0 ? fuchi : naka); Hako(x - 4, y - 17, 9, 9, fuchi); Hako(x - 3, y - 16, 7, 8, naka); }
        /// <summary>9 つに分けて、窓や札をのばす。b = ふちの幅</summary>
        public static void Mado(Sp s, float x, float y, float w, float h, int b = 11, uint c = SIRO, int flash = 0)
        {
            x = M.Floor(x + .5f); y = M.Floor(y + .5f); w = M.Floor(w); h = M.Floor(h); uint q = K(0, flash, s.p); float m = s.w - b * 2, n = s.h - b * 2;
            for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++)
                {
                    float sx = i == 0 ? 0 : i == 1 ? b : s.w - b, sy = j == 0 ? 0 : j == 1 ? b : s.h - b, sw = i == 1 ? m : b, sh = j == 1 ? n : b, X = i == 0 ? x : i == 1 ? x + b : x + w - b, Y = j == 0 ? y : j == 1 ? y + b : y + h - b, W = i == 1 ? w - b * 2 : b, H = j == 1 ? h - b * 2 : b;
                    if (i != 1 && j != 1) { Q(fg, s, X, Y, X + W, Y + H, s.x + sx, s.y + sy, sw, sh, c, q, false); continue; }
                    // ふちは、のばさずに並べる（ドットの大きさをくずさない）
                    for (float yy = 0; yy < H; yy += sh) for (float xx = 0; xx < W; xx += sw) { float ww = Math.Min(sw, W - xx), hh = Math.Min(sh, H - yy); Q(fg, s, X + xx, Y + yy, X + xx + ww, Y + yy + hh, s.x + sx, s.y + sy, ww, hh, c, q, false); }
                }
        }

        // ---- 字 ----
        static Ji J(int f, char c) { Ji j; var g = f == 16 ? G16 : G12; return g.TryGetValue(c, out j) ? j : g.TryGetValue('?', out j) ? j : null; }
        public static float Haba(int f, string s) { float w = 0, m = 0; foreach (var c in s) { if (c == '\n') { m = Math.Max(m, w); w = 0; } else { var j = J(f, c); if (j != null) w += j.adv; } } return Math.Max(m, w); }
        /// <summary>字を出す。n = はじめから何字まで。fuchi = ふちの色（0 なら無し）</summary>
        public static void Moji(int f, float x, float y, string s, uint c, int n = 9999, float gyo = 0, uint fuchi = 0)
        {
            if (fuchi != 0) { Moji(f, x - 1, y, s, fuchi, n, gyo); Moji(f, x + 1, y, s, fuchi, n, gyo); Moji(f, x, y - 1, s, fuchi, n, gyo); Moji(f, x, y + 1, s, fuchi, n, gyo); Moji(f, x + 1, y + 1, s, fuchi, n, gyo); }
            float X = M.Floor(x + .5f), Y = M.Floor(y + .5f), x0 = X; if (gyo == 0) gyo = f + (f == 16 ? 5 : 3); uint q = K(0, 0, 0);
            foreach (var ch in s) { if (n-- <= 0) break; if (ch == '\n') { X = x0; Y += gyo; continue; } var j = J(f, ch); if (j == null) continue; if (j.w > 0) { fg.Need(4); Q(fg, ten, X + j.ox, Y + j.oy, X + j.ox + j.w, Y + j.oy + j.h, j.x, j.y, j.w, j.h, c, q, false); } X += j.adv; }
        }
        /// <summary>縦書き。(x, y) = 行のまん中と、上のはし</summary>
        public static void Tate(int f, float x, float y, string s, uint c, float gyo = 0, uint fuchi = 0) { if (gyo == 0) gyo = f + 1; x = M.Floor(x + .5f); y = M.Floor(y + .5f); foreach (var ch in s) { var k = ch.ToString(); Moji(f, x - f / 2, y, k, c, 9, 0, fuchi); y += gyo; } }
        /// <summary>輪。yoko = 横、tate = 縦の半径</summary>
        public static void En(Kami k, float x, float y, float yoko, float tate, float w, uint c, int add = 0, int n = 28) { if (c >> 24 == 0) return; float px = x + yoko, py = y; for (int i = 1; i <= n; i++) { float a = i * 6.2832f / n, qx = x + M.Cos(a) * yoko, qy = y + M.Sin(a) * tate; Sen(k, px, py, qx, qy, w, c, add); px = qx; py = qy; } }
        public static void Naka(int f, float x, float y, string s, uint c, uint fuchi = 0) { Moji(f, x - Haba(f, s) * .5f, y, s, c, 9999, 0, fuchi); }
        // 太い字：上から下へ色が変わり、濃いふちと影がつく（ゲームセンターの看板のように）
        static readonly int[] FDX = { -1, 0, 1, 2, -1, 2, -1, 0, 1, 2, 0, 1 }, FDY = { -1, -1, -1, -1, 0, 0, 1, 1, 1, 1, 2, 2 };
        public static float HabaF(string s, int aki = 1) { return Haba(16, s) + s.Length * aki; }
        public static void Futo(float x, float y, string s, int ue, int sita, int fuchi, float a = 1, int aki = 1)
        {
            if (a <= 0) return; float X0 = M.Floor(x + .5f), Y0 = M.Floor(y + .5f); uint f = C(fuchi, a), q = K(0, 0, ten.p);
            for (int p = 0; p < 14; p++)
            {
                bool hon = p > 11; float X = X0 + (hon ? p - 12 : FDX[p]), Y = Y0 + (hon ? 0 : FDY[p]);
                foreach (var ch in s)
                {
                    var j = J(16, ch); if (j == null) continue; if (j.w > 0) { Q(fg, ten, X + j.ox, Y + j.oy, X + j.ox + j.w, Y + j.oy + j.h, j.x, j.y, j.w, j.h, f, q, false); if (hon) { var t = fg.t; int n = fg.n; t[n - 4].c = t[n - 3].c = A(Mix(ue, sita, M.C1((j.oy - 2) / 13f)), a); t[n - 2].c = t[n - 1].c = A(Mix(ue, sita, M.C1((j.oy + j.h - 2) / 13f)), a); } } X += j.adv + aki;
                }
            }
        }
        public static void FutoNaka(float x, float y, string s, int ue, int sita, int fuchi, float a = 1, int aki = 1) { Futo(x - HabaF(s, aki) * .5f, y, s, ue, sita, fuchi, a, aki); }
        /// <summary>かざり数字。yose = 0 左、.5 まん中、1 右</summary>
        public static float Kazu(string set, float x, float y, string s, float yose = 0, uint c = SIRO, int flash = 0, float sc = 1)
        {
            float w = 0; foreach (var ch in s) { int a; w += ADV.TryGetValue(set + (int)ch, out a) ? a : 6; } x -= w * yose * sc; if (c >> 24 == 0) return w; foreach (var ch in s) { Sp p; int a; if (S.TryGetValue(set + (int)ch, out p)) { if (sc == 1) D(p, x, y, c, 0, flash); else X(p, x, y, sc, sc, 0, c, 0, flash); } x += (ADV.TryGetValue(set + (int)ch, out a) ? a : 6) * sc; } return w;
        }
    }

    public static class M
    {
        public const float PI = 3.14159265f; public static float Sin(float a) { return (float)Math.Sin(a); } public static float Cos(float a) { return (float)Math.Cos(a); } public static float Sqrt(float a) { return (float)Math.Sqrt(a); } public static float Atan2(float y, float x) { return (float)Math.Atan2(y, x); } public static float Floor(float a) { return (float)Math.Floor(a); } public static float Abs(float a) { return Math.Abs(a); } public static float Pow(float a, float b) { return (float)Math.Pow(a, b); } public static float Exp(float a) { return (float)Math.Exp(a); }
        public static float Clamp(float a, float b, float c) { return a < b ? b : a > c ? c : a; } public static float C1(float a) { return a < 0 ? 0 : a > 1 ? 1 : a; } public static float Lerp(float a, float b, float t) { return a + (b - a) * t; }
        public static float Out(float t) { t = 1 - C1(t); return 1 - t * t * t; } public static float In(float t) { t = C1(t); return t * t * t; } public static float IO(float t) { t = C1(t); return t * t * (3 - 2 * t); }
        public static float Back(float t, float s = 1.9f) { t = C1(t) - 1; return t * t * ((s + 1) * t + s) + 1; } public static float Bane(float t) { t = C1(t); return t >= 1 ? 1 : 1 - Pow(2, -9 * t) * Cos(t * 13); }
        public static float Tikaku(float a, float b, float k, float dt) { return b + (a - b) * Exp(-k * dt); }
        // 見た目だけに使う、でたらめ（遊びの決まりには使わない）
        static uint r = 2463534242u; public static float R() { r ^= r << 13; r ^= r >> 17; r ^= r << 5; return (r & 0xffffff) / 16777216f; } public static float R(float a, float b) { return a + (b - a) * R(); } public static int Ri(int n) { return (int)(R() * n) % n; }
        public static float Mura(float x) { float i = Floor(x), f = x - i; f = f * f * (3 - 2 * f); return Lerp(H(i), H(i + 1), f); } static float H(float i) { return Fr(Sin(i * 127.1f + 3.7f) * 43758.547f); } public static float Fr(float x) { return x - Floor(x); }
    }
}
