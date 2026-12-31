using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>
    /// 当たり。巨大騎兵の体は、骨ごとの三角形の木（BVH）で持ち、骨といっしょに動く。見える装甲と同じ組み方の、軽い形（Kyohei.Atari）から作る。
    /// 三角形は、表から当たった時だけ止める。線（Ray）、球（Tama）、いちばん近いつかめる所（Chikai）の 3 つで調べる
    /// </summary>
    public sealed class Atari
    {
        public const int KABE = 1, TSUKAMU = 2, SOTO = 16, NAKA = 32, SHIMA = 64, MARUGOTO = KABE | TSUKAMU;
        /// <summary>島（動かない物）の骨の番号</summary>
        public const int JI = (int)Kyohei.B.N;
        public struct Ten { public float d; public V3 p, n; public int bone, f, part; }

        /// <summary>1 つの骨についた面のかたまり</summary>
        public sealed class Men
        {
            public int bone, sou, tri; public V3[] a, b, c, n, na, nb, nc; public byte[] f; public short[] part; float[] bx; int[] nx; public V3 lo, hi; int nodes;
            public Men(int bone, int sou, List<(Kata k, int f, int part)> src, V3 origin)
            {
                this.bone = bone; this.sou = sou; int T = 0; foreach (var s in src) T += s.k.t.Count / 3; tri = T; a = new V3[T]; b = new V3[T]; c = new V3[T]; n = new V3[T]; na = new V3[T]; nb = new V3[T]; nc = new V3[T]; f = new byte[T]; part = new short[T]; int m = 0;
                foreach (var s in src) for (int i = 0; i < s.k.t.Count; i += 3) { int x = s.k.t[i], y = s.k.t[i + 1], z = s.k.t[i + 2]; a[m] = s.k.p[x] - origin; b[m] = s.k.p[y] - origin; c[m] = s.k.p[z] - origin; n[m] = V3.Cross(b[m] - a[m], c[m] - a[m]).Unit; na[m] = s.k.n[x]; nb[m] = s.k.n[y]; nc[m] = s.k.n[z]; f[m] = (byte)s.f; part[m] = (short)s.part; if (n[m].Sq < 0.5f) continue; m++; }
                tri = m; Kumu();
            }
            void Kumu()
            {
                int T = tri; var id = new int[T]; var ce = new V3[T]; for (int i = 0; i < T; i++) { id[i] = i; ce[i] = (a[i] + b[i] + c[i]) * (1 / 3f); } var B = new List<float>(); var X = new List<int>(); Waru(id, ce, 0, T, B, X); bx = B.ToArray(); nx = X.ToArray(); nodes = nx.Length / 2;
                a = Nara(a, id); b = Nara(b, id); c = Nara(c, id); n = Nara(n, id); na = Nara(na, id); nb = Nara(nb, id); nc = Nara(nc, id); f = Nara(f, id); part = Nara(part, id); if (T > 0) { lo = new V3(bx[0], bx[1], bx[2]); hi = new V3(bx[3], bx[4], bx[5]); }
            }
            static Q[] Nara<Q>(Q[] s, int[] id) { var r = new Q[id.Length]; for (int i = 0; i < r.Length; i++) r[i] = s[id[i]]; return r; }
            // 節：葉は nx = (はじめ, 数)、枝は nx = (右の子, 0)。左の子は、すぐ次
            void Waru(int[] id, V3[] ce, int s, int e, List<float> B, List<int> X)
            {
                int me = X.Count / 2; X.Add(0); X.Add(0); V3 l = new V3(1e9f, 1e9f, 1e9f), h = -l, cl = l, ch = h; for (int i = s; i < e; i++) { int t = id[i]; Fit(ref l, ref h, a[t]); Fit(ref l, ref h, b[t]); Fit(ref l, ref h, c[t]); Fit(ref cl, ref ch, ce[t]); } B.Add(l.x); B.Add(l.y); B.Add(l.z); B.Add(h.x); B.Add(h.y); B.Add(h.z);
                if (e - s <= 4) { X[me * 2] = s; X[me * 2 + 1] = Math.Max(e - s, 0); if (e == s) X[me * 2 + 1] = -1; return; } var d = ch - cl; int ax = d.x > d.y && d.x > d.z ? 0 : d.y > d.z ? 1 : 2; Array.Sort(id, s, e - s, Comparer<int>.Create((p, q) => { float u = G(ce[p], ax), v = G(ce[q], ax); return u < v ? -1 : u > v ? 1 : p.CompareTo(q); })); int m = (s + e) / 2; Waru(id, ce, s, m, B, X); X[me * 2] = X.Count / 2; Waru(id, ce, m, e, B, X);
            }
            static float G(V3 v, int a) { return a == 0 ? v.x : a == 1 ? v.y : v.z; }
            static void Fit(ref V3 l, ref V3 h, V3 p) { if (p.x < l.x) l.x = p.x; if (p.y < l.y) l.y = p.y; if (p.z < l.z) l.z = p.z; if (p.x > h.x) h.x = p.x; if (p.y > h.y) h.y = p.y; if (p.z > h.z) h.z = p.z; }
            [ThreadStatic] static int[] st;

            /// <summary>線と面。表から当たった、いちばん近い所。len は、見つかるたびに短くする</summary>
            public bool Ray(V3 o, V3 d, ref float len, int mask, out int hit)
            {
                hit = -1; if (nodes == 0) return false; if (st == null) st = new int[128]; int sp = 0; st[sp++] = 0; float ix = 1 / (MathF.Abs(d.x) < 1e-9f ? 1e-9f : d.x), iy = 1 / (MathF.Abs(d.y) < 1e-9f ? 1e-9f : d.y), iz = 1 / (MathF.Abs(d.z) < 1e-9f ? 1e-9f : d.z);
                while (sp > 0)
                {
                    int i = st[--sp], q = i * 6; float x0 = (bx[q] - o.x) * ix, x1 = (bx[q + 3] - o.x) * ix, y0 = (bx[q + 1] - o.y) * iy, y1 = (bx[q + 4] - o.y) * iy, z0 = (bx[q + 2] - o.z) * iz, z1 = (bx[q + 5] - o.z) * iz; float t0 = MathF.Max(MathF.Max(MathF.Min(x0, x1), MathF.Min(y0, y1)), MathF.Max(MathF.Min(z0, z1), 0)), t1 = MathF.Min(MathF.Min(MathF.Max(x0, x1), MathF.Max(y0, y1)), MathF.Min(MathF.Max(z0, z1), len)); if (t0 > t1) continue;
                    int cn = nx[i * 2 + 1]; if (cn == 0) { st[sp++] = nx[i * 2]; st[sp++] = i + 1; continue; } if (cn < 0) continue; for (int t = nx[i * 2], e = t + cn; t < e; t++)
                    {
                        if ((f[t] & mask) == 0) continue; float dn = V3.Dot(d, n[t]); if (dn > -1e-6f) continue; float k = V3.Dot(a[t] - o, n[t]) / dn; if (k < 0 || k > len) continue; var p = o + d * k; if (V3.Dot(V3.Cross(b[t] - a[t], p - a[t]), n[t]) < -1e-5f || V3.Dot(V3.Cross(c[t] - b[t], p - b[t]), n[t]) < -1e-5f || V3.Dot(V3.Cross(a[t] - c[t], p - c[t]), n[t]) < -1e-5f) continue; len = k; hit = t;
                    }
                }
                return hit >= 0;
            }
            /// <summary>点 q から r までの面を、順にわたす</summary>
            public void Tama(V3 q, float r, int mask, List<(int t, V3 p, float d2)> o)
            {
                if (nodes == 0) return; if (st == null) st = new int[128]; int sp = 0; st[sp++] = 0; float r2 = r * r; while (sp > 0)
                {
                    int i = st[--sp], g = i * 6; float dx = MathF.Max(MathF.Max(bx[g] - q.x, q.x - bx[g + 3]), 0), dy = MathF.Max(MathF.Max(bx[g + 1] - q.y, q.y - bx[g + 4]), 0), dz = MathF.Max(MathF.Max(bx[g + 2] - q.z, q.z - bx[g + 5]), 0); if (dx * dx + dy * dy + dz * dz > r2) continue;
                    int cn = nx[i * 2 + 1]; if (cn == 0) { st[sp++] = nx[i * 2]; st[sp++] = i + 1; continue; } if (cn < 0) continue; for (int t = nx[i * 2], e = t + cn; t < e; t++) { if ((f[t] & mask) == 0) continue; float s = V3.Dot(q - a[t], n[t]); if (s > r || s < -r) continue; var p = Chikaku(q, a[t], b[t], c[t]); float d2 = (q - p).Sq; if (d2 < r2) o.Add((t, p, d2)); }
                }
            }
            public V3 Narasu(int t, V3 p) { V3 u = b[t] - a[t], v = c[t] - a[t], w = p - a[t]; float d00 = u.Sq, d01 = V3.Dot(u, v), d11 = v.Sq, d20 = V3.Dot(w, u), d21 = V3.Dot(w, v), D = d00 * d11 - d01 * d01; if (D < 1e-12f) return n[t]; float y = (d11 * d20 - d01 * d21) / D, z = (d00 * d21 - d01 * d20) / D; var r = (na[t] * (1 - y - z) + nb[t] * y + nc[t] * z).Unit; return r.Sq < 0.5f ? n[t] : r; }
        }
        /// <summary>三角形の上の、いちばん近い点</summary>
        public static V3 Chikaku(V3 p, V3 a, V3 b, V3 c)
        {
            V3 ab = b - a, ac = c - a, ap = p - a; float d1 = V3.Dot(ab, ap), d2 = V3.Dot(ac, ap); if (d1 <= 0 && d2 <= 0) return a; V3 bp = p - b; float d3 = V3.Dot(ab, bp), d4 = V3.Dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b; float vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return a + ab * (d1 / (d1 - d3));
            V3 cp = p - c; float d5 = V3.Dot(ab, cp), d6 = V3.Dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c; float vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return a + ac * (d2 / (d2 - d6)); float va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return b + (c - b) * ((d4 - d3) / (d4 - d3 + (d5 - d6))); float dn = 1 / (va + vb + vc); return a + ab * (vb * dn) + ac * (vc * dn);
        }

        public readonly List<Men> men = new List<Men>(); public readonly Ugoki u; readonly List<(int t, V3 p, float d2)> buf = new List<(int, V3, float)>(); public readonly List<Ten> ten = new List<Ten>();
        /// <summary>いま当たる層（外がわ / 中 / 島）</summary>
        public int sou = SOTO | SHIMA;
        public Atari(Ugoki u, Kyohei k)
        {
            this.u = u; int n = (int)Kyohei.B.N; for (int b = 0; b < n; b++) { var l = new List<(Kata, int, int)>(); for (int i = 0; i < k.parts.Count; i++) { var q = k.parts[i]; if ((int)q.bone != b) continue; var s = Kyohei.Atari(q); if (s == null) continue; l.Add((s, (int)(q.f & (Kyohei.F.Kabe | Kyohei.F.Tsukamu)), i)); } if (l.Count > 0) men.Add(new Men(b, SOTO, l, Kyohei.Rest[b])); }
        }
        public void Tasu(int bone, int sou, V3 origin, params (Kata, int, int)[] src) { men.Add(new Men(bone, sou, new List<(Kata, int, int)>(src), origin)); }
        public int Tri { get { int s = 0; foreach (var m in men) s += m.tri; return s; } }
        /// <summary>騎兵の骨ではない、動く台（はずみ車、ピストン、機兵のせなか など）。骨の番号は JI + 1 + 順番</summary>
        public sealed class Dai { public V3 w, w0; public Q4 g = Q4.id, g0 = Q4.id; public void Oku(V3 p, Q4 q) { w = w0 = p; g = g0 = q; } public void Ugoku(V3 p, Q4 q) { w0 = w; g0 = g; w = p; g = q; } }
        public readonly List<Dai> dai = new List<Dai>(); public int DaiTasu(out Dai d) { d = new Dai(); dai.Add(d); return JI + dai.Count; }
        /// <summary>動く物か（世界に固まっていないか）</summary>
        public static bool Ugoku(int b) { return b >= 0 && b != JI; }
        void Zahyo(int b, out V3 w, out Q4 g) { if (b == JI) { w = V3.zero; g = Q4.id; } else if (b > JI) { var d = dai[b - JI - 1]; w = d.w; g = d.g; } else { w = u.W[b]; g = u.G[b]; } }

        /// <summary>左の腕と盾を、当たりから外す（頭の上をはらう間。かわした人が、手に運ばれないように）</summary>
        public bool udeNuki; public static bool Hidariude(int b) { return b == (int)Kyohei.B.UdeL1 || b == (int)Kyohei.B.UdeL2 || b == (int)Kyohei.B.Tate; }
        /// <summary>世界の線。len までで、いちばん近い所</summary>
        public bool Ray(V3 o, V3 dir, float len, int mask, out Ten r)
        {
            r = default; r.d = len; bool ok = false; foreach (var m in men)
            {
                if ((m.sou & sou) == 0 || udeNuki && Hidariude(m.bone)) continue; Zahyo(m.bone, out var w, out var g); var gi = g.Inv; V3 lo = gi * (o - w), ld = gi * dir; var c = (m.lo + m.hi) * 0.5f; float R = (m.hi - m.lo).Len * 0.5f, al = Mt.Clamp(V3.Dot(c - lo, ld), 0, r.d); if ((lo + ld * al - c).Sq > R * R) continue; float L = r.d; if (m.Ray(lo, ld, ref L, mask, out int h)) { ok = true; r.d = L; r.n = g * m.n[h]; r.bone = m.bone; r.f = m.f[h]; r.part = m.part[h]; }
            }
            if (ok) r.p = o + dir * r.d; return ok;
        }
        /// <summary>球が触れている所を、全部 ten へ（近い順ではない）。裏から深く入った面は数えない</summary>
        public int Tama(V3 o, float rad, int mask, float ura = 0.25f)
        {
            ten.Clear(); foreach (var m in men)
            {
                if ((m.sou & sou) == 0 || udeNuki && Hidariude(m.bone)) continue; Zahyo(m.bone, out var w, out var g); var q = g.Inv * (o - w); if (q.x < m.lo.x - rad || q.y < m.lo.y - rad || q.z < m.lo.z - rad || q.x > m.hi.x + rad || q.y > m.hi.y + rad || q.z > m.hi.z + rad) continue; buf.Clear(); m.Tama(q, rad, mask, buf);
                foreach (var e in buf) { float s = V3.Dot(q - m.a[e.t], m.n[e.t]); if (s < -ura) continue; float d = MathF.Sqrt(e.d2); var nn = s > 0 && d > 1e-4f ? (q - e.p) * (1 / d) : m.n[e.t]; if (V3.Dot(nn, m.n[e.t]) < 0.1f) continue; ten.Add(new Ten { d = s > 0 ? d : -d, p = w + g * e.p, n = g * nn, bone = m.bone, f = m.f[e.t], part = m.part[e.t] }); }
            }
            return ten.Count;
        }
        /// <summary>いちばん近い、つかめる所。toward = その面が向いていてほしい向き（0 なら問わない）</summary>
        public bool Chikai(V3 o, float rad, int mask, V3 toward, float min, out Ten r)
        {
            r = default; float best = 1e9f; bool ok = false; foreach (var m in men)
            {
                if ((m.sou & sou) == 0 || udeNuki && Hidariude(m.bone)) continue; Zahyo(m.bone, out var w, out var g); var gi = g.Inv; var q = gi * (o - w); if (q.x < m.lo.x - rad || q.y < m.lo.y - rad || q.z < m.lo.z - rad || q.x > m.hi.x + rad || q.y > m.hi.y + rad || q.z > m.hi.z + rad) continue; buf.Clear(); m.Tama(q, rad, mask, buf); var tw = gi * toward;
                foreach (var e in buf) { if (V3.Dot(q - m.a[e.t], m.n[e.t]) < -0.9f) continue; float f = V3.Dot(m.n[e.t], tw); if (toward.Sq > 0.1f && f < min) continue; float s = MathF.Sqrt(e.d2) - 0.12f * f; if (s >= best) continue; best = s; ok = true; r.d = MathF.Sqrt(e.d2); r.p = w + g * e.p; r.n = g * m.Narasu(e.t, e.p); r.bone = m.bone; r.f = m.f[e.t]; r.part = m.part[e.t]; }
            }
            return ok;
        }
        /// <summary>骨 b についた場所 p が、この 1 コマで動いた量</summary>
        public V3 Hako(int b, V3 p) { if (!Ugoku(b)) return V3.zero; if (b > JI) { var d = dai[b - JI - 1]; return d.w + d.g * (d.g0.Inv * (p - d.w0)) - p; } return u.Hako(b, p); }
        /// <summary>骨 b についた向き d が、この 1 コマで回った先</summary>
        public V3 Mawasu(int b, V3 d) { if (!Ugoku(b)) return d; if (b > JI) { var q = dai[b - JI - 1]; return q.g * (q.g0.Inv * d); } return u.G[b] * (u.G0[b].Inv * d); }
        public V3 In(int b, V3 p) { if (!Ugoku(b)) return p; Zahyo(b, out var w, out var g); return g.Inv * (p - w); }
        public V3 Out(int b, V3 p) { if (!Ugoku(b)) return p; Zahyo(b, out var w, out var g); return w + g * p; }
        public V3 InD(int b, V3 d) { if (!Ugoku(b)) return d; Zahyo(b, out _, out var g); return g.Inv * d; }
        public V3 OutD(int b, V3 d) { if (!Ugoku(b)) return d; Zahyo(b, out _, out var g); return g * d; }
    }
}
