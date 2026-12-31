using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>色（r g b a）</summary>
    public struct C4
    {
        public float r, g, b, a; public C4(float r, float g, float b, float a = 1) { this.r = r; this.g = g; this.b = b; this.a = a; } public static readonly C4 white = new C4(1, 1, 1);
        public static C4 operator *(C4 a, float k) { return new C4(a.r * k, a.g * k, a.b * k, a.a); }
        public static C4 Mix(C4 a, C4 b, float t) { return new C4(Mt.Lerp(a.r, b.r, t), Mt.Lerp(a.g, b.g, t), Mt.Lerp(a.b, b.b, t), Mt.Lerp(a.a, b.a, t)); }
        public C4 A(float k) { return new C4(r, g, b, k); }
    }

    /// <summary>
    /// 形を組む道具（Unity が無くても動く）。輪を並べた胴、板金、とげ、管、箱。遊びの当たりも、見える形も、ここから作る。
    /// 点が持つ物：場所 p、法線 n、色 c、uv（m で測った、面の上の場所）、e = ふちまでの長さ（m）、k = 模様の種類（x 種類, y 光, z 個体の種）、s = 太らせる向き（輪かくの線用）
    /// </summary>
    public sealed class Kata
    {
        public readonly List<V3> p = new List<V3>(), n = new List<V3>(), k = new List<V3>(), s = new List<V3>(); public readonly List<float> u = new List<float>(), v = new List<float>(), e = new List<float>(); public readonly List<C4> c = new List<C4>(); public readonly List<int> t = new List<int>();
        public C4 color = C4.white; public V3 kind; public float edge = 9; public int Count { get { return p.Count; } }
        /// <summary>当たり用の形を作っている（ふちの帯、小さなとげ、飾りを省く）</summary>
        public bool ata;
        public int Point(V3 q, float a, float b) { p.Add(q); u.Add(a); v.Add(b); e.Add(edge); c.Add(color); k.Add(kind); return p.Count - 1; }
        public void Tri(int a, int b, int d) { t.Add(a); t.Add(b); t.Add(d); }
        public void Quad(int a, int b, int d, int f) { Tri(a, b, d); Tri(a, d, f); }

        /// <summary>式 f(u, v) の面。o から見て外を向くように、裏がえっていたら直す（o が無ければ、そのまま）</summary>
        public int Patch(int nu, int nv, Func<float, float, V3> f, V3? o = null, float su = 1, float sv = 1, bool flip = false)
        {
            int a0 = p.Count, from = t.Count; for (int j = 0; j <= nv; j++) for (int i = 0; i <= nu; i++) { float x = (float)i / nu, y = (float)j / nv; Point(f(x, y), x * su, y * sv); }
            for (int j = 0; j < nv; j++) for (int i = 0; i < nu; i++) { int a = a0 + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, g = d + 1; if (flip) Quad(a, b, g, d); else Quad(a, d, g, b); }
            if (o != null) Outward(from, o.Value); return a0;
        }
        public void Outward(int from, V3 o) { float q = 0; for (int i = from; i < t.Count; i += 3) { V3 a = p[t[i]], b = p[t[i + 1]], d = p[t[i + 2]]; q += V3.Dot(V3.Cross(b - a, d - a), (a + b + d) * (1 / 3f) - o); } if (q < 0) Turn(from); }
        public void Turn(int from = 0) { for (int i = from; i < t.Count; i += 3) { int q = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = q; } }

        /// <summary>箱。bev = かどを落とす大きさ</summary>
        public void Box(V3 o, V3 h, Q4 q, float bev = 0)
        {
            int from = t.Count; if (bev <= 0) { for (int a = 0; a < 3; a++) for (int r = -1; r <= 1; r += 2) { V3 N = Ax(a) * r, U = Ax((a + 1) % 3), W = Ax((a + 2) % 3); int b = p.Count; for (int j = 0; j < 4; j++) { var g = N + U * ((j & 1) * 2 - 1) + W * ((j >> 1) * 2 - 1); Point(o + q * new V3(g.x * h.x, g.y * h.y, g.z * h.z), (j & 1) * 2 * G(h, (a + 1) % 3), (j >> 1) * 2 * G(h, (a + 2) % 3)); } Quad(b, b + 1, b + 3, b + 2); } }
            else
            {
                int[,,] id = new int[3, 4, 2]; for (int a = 0; a < 3; a++) for (int r = 0; r < 2; r++) { int U = (a + 1) % 3, W = (a + 2) % 3; for (int j = 0; j < 4; j++) { var g = new float[3]; g[a] = (r * 2 - 1) * G(h, a); g[U] = ((j & 1) * 2 - 1) * (G(h, U) - bev); g[W] = ((j >> 1) * 2 - 1) * (G(h, W) - bev); id[a, j, r] = Point(o + q * new V3(g[0], g[1], g[2]), g[U], g[W]); } }
                for (int a = 0; a < 3; a++) for (int r = 0; r < 2; r++) Quad(id[a, 0, r], id[a, 1, r], id[a, 3, r], id[a, 2, r]);
                for (int a = 0; a < 3; a++) { int b = (a + 1) % 3; for (int r = 0; r < 2; r++) for (int m = 0; m < 2; m++) Quad(id[a, m, r], id[a, m | 2, r], id[b, (r << 1) | 1, m], id[b, r << 1, m]); }
                for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) for (int z = 0; z < 2; z++) Tri(id[0, y | z << 1, x], id[1, z | x << 1, y], id[2, x | y << 1, z]);
            }
            for (int i = from; i < t.Count; i += 3) { V3 a = p[t[i]], b = p[t[i + 1]], d = p[t[i + 2]]; if (V3.Dot(V3.Cross(b - a, d - a), (a + b + d) * (1 / 3f) - o) < 0) { int g = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = g; } }
        }
        static V3 Ax(int a) { return a == 0 ? V3.right : a == 1 ? V3.up : V3.fwd; }
        static float G(V3 h, int a) { return a == 0 ? h.x : a == 1 ? h.y : h.z; }

        /// <summary>線にそった管。r(t) = 太さ、sides 角の数。cap = 先をとじる。flat = 横につぶす割合、up = つぶす向き</summary>
        public void Tube(V3[] path, Func<float, float> r, int sides = 8, int cut = 3, bool cap = true, float flat = 1, V3? up = null)
        {
            int L = path.Length - 1, m = L * cut, a0 = p.Count, from = t.Count; V3 side = V3.zero; float len = 0; V3 was = path[0];
            for (int j = 0; j <= m; j++)
            {
                float x = (float)j / m * L; int i = Math.Min((int)x, L - 1); V3 q = On(path, i, x - i), d = (On(path, i, MathF.Min(x - i + 0.02f, 1)) - On(path, i, MathF.Max(x - i - 0.02f, 0))).Unit; if (j == 0) side = V3.Cross(up ?? (MathF.Abs(d.y) > 0.9f ? V3.fwd : V3.up), d).Unit; else { side = side - d * V3.Dot(side, d); side = side.Unit; } var w = V3.Cross(d, side); len += (q - was).Len; was = q; float R = r((float)j / m);
                for (int g = 0; g <= sides; g++) { float a = (float)g / sides * Mt.TAU; Point(q + (side * (MathF.Cos(a) * flat) + w * MathF.Sin(a)) * R, (float)g / sides * Mt.TAU * MathF.Max(R, 0.05f), len); }
            }
            for (int j = 0; j < m; j++) for (int g = 0; g < sides; g++) { int a = a0 + j * (sides + 1) + g, b = a + 1, d = a + sides + 1, f = d + 1; Quad(a, b, f, d); }
            if (cap) { int a = Point(path[0], 0, 0), b = Point(path[L], 0, len); for (int g = 0; g < sides; g++) { Tri(a, a0 + g + 1, a0 + g); int f = a0 + m * (sides + 1) + g; Tri(b, f, f + 1); } }
        }
        public static V3 On(V3[] q, int i, float t) { V3 a = q[Math.Max(i - 1, 0)], b = q[i], c = q[i + 1], d = q[Math.Min(i + 2, q.Length - 1)]; float t2 = t * t, t3 = t2 * t; return (b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t2 + (b * 3 - a - c * 3 + d) * t3) * 0.5f; }
        /// <summary>とげ：根もとから先へ、細くなる角（つの）。bend = 先を曲げる向きと長さ</summary>
        public void Toge(V3 at, V3 dir, float len, float r, V3 bend, int sides = 5, int cut = 3, float flat = 1) { if (ata && (r < 0.85f || kind.x == 3)) return; if (ata) { sides = 4; cut = 1; } var d = dir.Unit; Tube(new[] { at, at + d * (len * 0.5f) + bend * 0.25f, at + d * len + bend }, x => r * MathF.Pow(MathF.Max(0, 1 - x), 0.85f) + 0.001f, sides, cut, true, flat); }

        /// <summary>
        /// 板金：f(u, v) の面にそった、厚みのある板。ふちは、ひとまわり高い帯。o = 内がわの点（外の向きを決める）
        /// th 厚み, rim ふちの幅, up ふちの高さ, puff まん中のふくらみ, back うらの面も作る
        /// </summary>
        public void Ita(Func<float, float, V3> f, V3 o, int nu, int nv, float th, float rim, float up, float puff, C4 trim, bool back = false, float skirt = -1)
        {
            if (ata) { ItaA(f, o, nu, nv, th, puff, back, skirt < 0 ? th * 0.6f + 0.15f : skirt); return; } float Lu = 0, Lv = 0; for (int i = 0; i < 8; i++) { Lu += (f((i + 1) / 8f, 0.5f) - f(i / 8f, 0.5f)).Len; Lv += (f(0.5f, (i + 1) / 8f) - f(0.5f, i / 8f)).Len; }
            float[] U = Cut(nu, rim / MathF.Max(Lu, 0.01f)), V = Cut(nv, rim / MathF.Max(Lv, 0.01f)); int a = U.Length, b = V.Length; if (skirt < 0) skirt = th * 0.6f + 0.15f; var P = new V3[a, b]; var N = new V3[a, b]; const float h = 0.012f; float sg = 0;
            for (int j = 0; j < b; j++) for (int i = 0; i < a; i++) { P[i, j] = f(U[i], V[j]); var du = f(MathF.Min(U[i] + h, 1), V[j]) - f(MathF.Max(U[i] - h, 0), V[j]); var dv = f(U[i], MathF.Min(V[j] + h, 1)) - f(U[i], MathF.Max(V[j] - h, 0)); N[i, j] = V3.Cross(du, dv).Unit; sg += V3.Dot(N[i, j], P[i, j] - o); }
            if (sg < 0) for (int j = 0; j < b; j++) for (int i = 0; i < a; i++) N[i, j] = -N[i, j]; var body = color; float ed = edge; bool R(int i, int m) { return i == 0 || i == m - 2; }
            float D(int i, int j) { return MathF.Min(MathF.Min(U[i], 1 - U[i]) * Lu, MathF.Min(V[j], 1 - V[j]) * Lv); } float H(int i, int j, bool rm) { return th + (rm ? up : puff * MathF.Sin(U[i] * Mt.PI) * MathF.Sin(V[j] * Mt.PI)); }
            int Put(int i, int j, float hh) { edge = D(i, j); return Point(P[i, j] + N[i, j] * hh, U[i] * Lu, V[j] * Lv); } bool flip = sg < 0;
            void Q(int q0, int q1, int q2, int q3) { if (flip) Quad(q0, q3, q2, q1); else Quad(q0, q1, q2, q3); }
            for (int j = 0; j < b - 1; j++) for (int i = 0; i < a - 1; i++)
            {
                bool rm = R(i, a) || R(j, b); color = rm ? trim : body; Q(Put(i, j, H(i, j, rm)), Put(i + 1, j, H(i + 1, j, rm)), Put(i + 1, j + 1, H(i + 1, j + 1, rm)), Put(i, j + 1, H(i, j + 1, rm)));
                if (back) { color = body * 0.45f; Q(Put(i, j, -skirt), Put(i, j + 1, -skirt), Put(i + 1, j + 1, -skirt), Put(i + 1, j, -skirt)); }
            }
            // ふちの段：帯の内がわの、小さな立ち上がり
            color = trim * 0.7f; if (up > 0.01f) { for (int i = 1; i < a - 2; i++) { Q(Put(i, 1, H(i, 1, true)), Put(i + 1, 1, H(i + 1, 1, true)), Put(i + 1, 1, H(i + 1, 1, false)), Put(i, 1, H(i, 1, false))); Q(Put(i, b - 2, H(i, b - 2, false)), Put(i + 1, b - 2, H(i + 1, b - 2, false)), Put(i + 1, b - 2, H(i + 1, b - 2, true)), Put(i, b - 2, H(i, b - 2, true))); } for (int j = 1; j < b - 2; j++) { Q(Put(1, j, H(1, j, true)), Put(1, j, H(1, j, false)), Put(1, j + 1, H(1, j + 1, false)), Put(1, j + 1, H(1, j + 1, true))); Q(Put(a - 2, j, H(a - 2, j, false)), Put(a - 2, j, H(a - 2, j, true)), Put(a - 2, j + 1, H(a - 2, j + 1, true)), Put(a - 2, j + 1, H(a - 2, j + 1, false))); } }
            // 外がわの厚み
            color = trim * 0.8f; for (int i = 0; i < a - 1; i++) { Q(Put(i, 0, -skirt), Put(i + 1, 0, -skirt), Put(i + 1, 0, H(i + 1, 0, true)), Put(i, 0, H(i, 0, true))); Q(Put(i, b - 1, H(i, b - 1, true)), Put(i + 1, b - 1, H(i + 1, b - 1, true)), Put(i + 1, b - 1, -skirt), Put(i, b - 1, -skirt)); }
            for (int j = 0; j < b - 1; j++) { Q(Put(0, j, -skirt), Put(0, j, H(0, j, true)), Put(0, j + 1, H(0, j + 1, true)), Put(0, j + 1, -skirt)); Q(Put(a - 1, j, H(a - 1, j, true)), Put(a - 1, j, -skirt), Put(a - 1, j + 1, -skirt), Put(a - 1, j + 1, H(a - 1, j + 1, true))); }
            color = body; edge = ed;
        }
        /// <summary>板金の、当たり用の形：ふちの帯が無い、なめらかな 1 枚と、まわりの厚み</summary>
        void ItaA(Func<float, float, V3> f, V3 o, int nu, int nv, float th, float puff, bool back, float skirt)
        {
            nu = Math.Max(2, nu / 2); nv = Math.Max(2, nv / 2); var P = new V3[nu + 1, nv + 1]; var N = new V3[nu + 1, nv + 1]; const float h = 0.012f; float sg = 0;
            for (int j = 0; j <= nv; j++) for (int i = 0; i <= nu; i++) { float u = (float)i / nu, w = (float)j / nv; P[i, j] = f(u, w); var du = f(MathF.Min(u + h, 1), w) - f(MathF.Max(u - h, 0), w); var dv = f(u, MathF.Min(w + h, 1)) - f(u, MathF.Max(w - h, 0)); N[i, j] = V3.Cross(du, dv).Unit; sg += V3.Dot(N[i, j], P[i, j] - o); }
            bool flip = sg < 0; int Put(int i, int j, float hh) { return Point(P[i, j] + N[i, j] * (flip ? -hh : hh), 0, 0); } void Q(int a, int b, int c1, int d) { if (flip) Quad(a, d, c1, b); else Quad(a, b, c1, d); } float H(int i, int j) { return th + puff * MathF.Sin((float)i / nu * Mt.PI) * MathF.Sin((float)j / nv * Mt.PI); }
            for (int j = 0; j < nv; j++) for (int i = 0; i < nu; i++) { Q(Put(i, j, H(i, j)), Put(i + 1, j, H(i + 1, j)), Put(i + 1, j + 1, H(i + 1, j + 1)), Put(i, j + 1, H(i, j + 1))); if (back) Q(Put(i, j, -skirt), Put(i, j + 1, -skirt), Put(i + 1, j + 1, -skirt), Put(i + 1, j, -skirt)); }
            for (int i = 0; i < nu; i++) { Q(Put(i, 0, -skirt), Put(i + 1, 0, -skirt), Put(i + 1, 0, th), Put(i, 0, th)); Q(Put(i, nv, th), Put(i + 1, nv, th), Put(i + 1, nv, -skirt), Put(i, nv, -skirt)); }
            for (int j = 0; j < nv; j++) { Q(Put(0, j, -skirt), Put(0, j, th), Put(0, j + 1, th), Put(0, j + 1, -skirt)); Q(Put(nu, j, th), Put(nu, j, -skirt), Put(nu, j + 1, -skirt), Put(nu, j + 1, th)); }
        }
        /// <summary>
        /// 平らに折った面の板金（かぶと・面当て）。q = まわりの点。ふちに細い帯をつけ、まん中を少し高くする。o = 内がわの点。mirror = 左がわにも、鏡にうつした物を作る
        /// </summary>
        public void Men(V3[] q, V3 o, float th, float rim, C4 trim, float puff = 0, bool mirror = true, float skirt = 0.35f)
        {
            for (int side = 0; side < (mirror ? 2 : 1); side++)
            {
                int m = q.Length; var P = new V3[m]; var mid = V3.zero; for (int i = 0; i < m; i++) { P[i] = side == 0 ? q[i] : new V3(-q[i].x, q[i].y, q[i].z); mid += P[i] * (1f / m); } var N = V3.zero; for (int i = 0; i < m; i++) N += V3.Cross(P[i] - mid, P[(i + 1) % m] - mid); N = N.Unit; var oo = side == 0 ? o : new V3(-o.x, o.y, o.z); bool rev = V3.Dot(N, mid - oo) < 0; if (rev) N = -N;
                var u = (P[1] - P[0]).Unit; var w = V3.Cross(N, u); var body = color; float ed = edge; var I = new V3[m]; float near = 99; for (int i = 0; i < m; i++) { V3 a = P[i], b = P[(i + 1) % m]; var d = (b - a).Unit; near = MathF.Min(near, ((mid - a) - d * V3.Dot(mid - a, d)).Len); }
                for (int i = 0; i < m; i++) { V3 a = P[(i + m - 1) % m], b = P[i], c1 = P[(i + 1) % m]; V3 e0 = (b - a).Unit, e1 = (c1 - b).Unit; var bis = (e1 - e0).Unit; float sn = MathF.Abs(V3.Dot(V3.Cross(e0, bis), N)); var inn = bis * (MathF.Min(rim, near * 0.45f) / MathF.Max(sn, 0.35f)); if (V3.Dot(inn, mid - b) < 0) inn = -inn; I[i] = b + inn; }
                int Pt(V3 g, float h, float e) { edge = e; var f = g + N * h; return Point(f, V3.Dot(g - P[0], u), V3.Dot(g - P[0], w)); } void T3(int a, int b, int c1) { if (rev) Tri(a, c1, b); else Tri(a, b, c1); } void Q3(int a, int b, int c1, int d) { T3(a, b, c1); T3(a, c1, d); }
                for (int i = 0; i < m; i++) { int j = (i + 1) % m; color = trim; Q3(Pt(P[i], th, 0), Pt(P[j], th, 0), Pt(I[j], th, rim), Pt(I[i], th, rim)); color = trim * 0.75f; Q3(Pt(P[i], -skirt, 0), Pt(P[j], -skirt, 0), Pt(P[j], th, 0), Pt(P[i], th, 0)); color = body; T3(Pt(I[i], th, rim), Pt(I[j], th, rim), Pt(mid, th + puff, near)); } color = body; edge = ed;
            }
        }
        static float[] Cut(int n, float r) { r = MathF.Min(r, 0.22f); var L = new List<float> { 0, r }; for (int i = 1; i < n; i++) L.Add(r + (1 - 2 * r) * i / n); L.Add(1 - r); L.Add(1); return L.ToArray(); }

        /// <summary>法線をそろえる。同じ場所の点のうち、なす角が soft 度より小さい面どうしだけを、なめらかにする（板金のかどは立てたまま）。輪かくの線を太らせる向き s は、同じ場所の全部の面の平均</summary>
        public void Finish(float soft = 38)
        {
            int T = t.Count; var fn = new V3[T / 3]; var keep = new List<int>(); for (int i = 0; i < T; i += 3) { fn[i / 3] = V3.Cross(p[t[i + 1]] - p[t[i]], p[t[i + 2]] - p[t[i]]); if (fn[i / 3].Sq > 1e-10f) keep.Add(i); }
            (int, int, int) K(V3 q) { return ((int)MathF.Round(q.x * 128), (int)MathF.Round(q.y * 128), (int)MathF.Round(q.z * 128)); }
            var at = new Dictionary<(int, int, int), List<int>>(); foreach (int i0 in keep) for (int d = 0; d < 3; d++) { int i = i0 + d; var g = K(p[t[i]]); if (!at.TryGetValue(g, out var l)) at[g] = l = new List<int>(); l.Add(i); }
            float cs = MathF.Cos(soft * Mt.D2R); var nn = new V3[T]; var ss = new V3[T]; foreach (var l in at.Values) { var all = V3.zero; for (int a = 0; a < l.Count; a++) all += fn[l[a] / 3].Unit; all = all.Unit; for (int a = 0; a < l.Count; a++) { var U = fn[l[a] / 3].Unit; var q = V3.zero; for (int b = 0; b < l.Count; b++) { var M = fn[l[b] / 3]; if (V3.Dot(U, M.Unit) >= cs) q += M; } nn[l[a]] = q.Unit; ss[l[a]] = all.Sq > 0.01f ? all : q.Unit; } }
            var P = new List<V3>(); var N = new List<V3>(); var K2 = new List<V3>(); var S = new List<V3>(); var U2 = new List<float>(); var V2 = new List<float>(); var E = new List<float>(); var C2 = new List<C4>(); var nt = new List<int>(); var same = new Dictionary<(int, int, int, int, int, int, int, int), int>();
            foreach (int i0 in keep) for (int d = 0; d < 3; d++)
            {
                int i = i0 + d, q = t[i]; var m = nn[i]; var g = K(p[q]); var cc = c[q]; var key = (g.Item1, g.Item2, g.Item3, (int)MathF.Round(m.x * 50) * 10007 + (int)MathF.Round(m.y * 50) * 101 + (int)MathF.Round(m.z * 50), (int)MathF.Round(u[q] * 32), (int)MathF.Round(v[q] * 32), (int)(cc.r * 255) << 16 | (int)(cc.g * 255) << 8 | (int)(cc.b * 255), (int)(k[q].x * 8) * 4096 + (int)(k[q].y * 64) * 64 + (int)(k[q].z * 16));
                if (!same.TryGetValue(key, out int o)) { o = P.Count; P.Add(p[q]); N.Add(m); S.Add(ss[i]); K2.Add(k[q]); U2.Add(u[q]); V2.Add(v[q]); E.Add(e[q]); C2.Add(cc); same[key] = o; } nt.Add(o);
            }
            Set(p, P); Set(n, N); Set(s, S); Set(k, K2); Set(u, U2); Set(v, V2); Set(e, E); Set(c, C2); t.Clear(); t.AddRange(nt);
        }
        static void Set<Q>(List<Q> a, List<Q> b) { a.Clear(); a.AddRange(b); }
        public void Move(V3 d) { for (int i = 0; i < p.Count; i++) p[i] = p[i] + d; }
        public void Add(Kata o) { int a = p.Count; p.AddRange(o.p); n.AddRange(o.n); s.AddRange(o.s); k.AddRange(o.k); u.AddRange(o.u); v.AddRange(o.v); e.AddRange(o.e); c.AddRange(o.c); foreach (var i in o.t) t.Add(a + i); }
    }

    /// <summary>輪を並べた、体の形（胴・首・脚・腕）。角度 a は 0 = 上（Y）、右（X）へ増える。t = 0〜1 は、はじめの輪から終わりの輪まで</summary>
    public sealed class Wa
    {
        readonly List<V3> c = new List<V3>(); readonly List<float> rx = new List<float>(), ry = new List<float>(), ex = new List<float>(); V3[] X, Y; public V3 right = V3.right;
        public Wa(V3 r) { right = r; } public Wa() { }
        public Wa To(V3 q, float x, float y, float e = 2) { c.Add(q); rx.Add(x); ry.Add(y); ex.Add(e); X = null; return this; }
        public Wa To(float x, float y, float z, float a, float b, float e = 2) { return To(new V3(x, y, z), a, b, e); }
        void Axes() { int n = c.Count; X = new V3[n]; Y = new V3[n]; for (int i = 0; i < n; i++) { var d = (c[Math.Min(i + 1, n - 1)] - c[Math.Max(i - 1, 0)]).Unit; X[i] = (right - d * V3.Dot(right, d)).Unit; Y[i] = V3.Cross(d, X[i]); } }
        static float Cr(List<float> q, int i, float t) { float a = q[Math.Max(i - 1, 0)], b = q[i], d = q[Math.Min(i + 1, q.Count - 1)], f = q[Math.Min(i + 2, q.Count - 1)], t2 = t * t, t3 = t2 * t; return (b * 2 + (d - a) * t + (a * 2 - b * 5 + d * 4 - f) * t2 + (b * 3 - a - d * 3 + f) * t3) * 0.5f; }
        static V3 Cr(List<V3> q, int i, float t) { V3 a = q[Math.Max(i - 1, 0)], b = q[i], d = q[Math.Min(i + 1, q.Count - 1)], f = q[Math.Min(i + 2, q.Count - 1)]; float t2 = t * t, t3 = t2 * t; return (b * 2 + (d - a) * t + (a * 2 - b * 5 + d * 4 - f) * t2 + (b * 3 - a - d * 3 + f) * t3) * 0.5f; }
        void At(float t, out int i, out float k) { if (X == null) Axes(); float x = Mt.Clamp(t, 0, 1) * (c.Count - 1); i = Math.Min((int)x, c.Count - 2); k = x - i; }
        public V3 Mid(float t) { At(t, out int i, out float k); return Cr(c, i, k); }
        public V3 Up(float t) { At(t, out int i, out float k); return V3.Lerp(Y[i], Y[i + 1], k).Unit; }
        public V3 Side(float t) { At(t, out int i, out float k); return V3.Lerp(X[i], X[i + 1], k).Unit; }
        /// <summary>面の上の点。off = 外へふくらませる長さ</summary>
        public V3 At(float a, float t, float off = 0)
        {
            At(t, out int i, out float k); float x = MathF.Max(0.02f, Cr(rx, i, k)) + off, y = MathF.Max(0.02f, Cr(ry, i, k)) + off, e = Mt.Lerp(ex[i], ex[i + 1], k), s = MathF.Sin(a), o = MathF.Cos(a); if (MathF.Abs(e - 2) > 0.01f) { s = MathF.Sign(s) * MathF.Pow(MathF.Abs(s), 2 / e); o = MathF.Sign(o) * MathF.Pow(MathF.Abs(o), 2 / e); }
            return Cr(c, i, k) + V3.Lerp(X[i], X[i + 1], k).Unit * (s * x) + V3.Lerp(Y[i], Y[i + 1], k).Unit * (o * y);
        }
        public V3 Out(float a, float t) { return (At(a, t, 1) - At(a, t, 0)).Unit; }
        /// <summary>輪かくの皮を張る</summary>
        public void Skin(Kata k, int nu, int nv, float a0 = 0, float a1 = Mt.TAU, float t0 = 0, float t1 = 1, float off = 0) { float R = 0; for (int i = 0; i < 12; i++) R += (At(Mt.Lerp(a0, a1, (i + 1) / 12f), (t0 + t1) / 2, off) - At(Mt.Lerp(a0, a1, i / 12f), (t0 + t1) / 2, off)).Len; float L = 0; for (int i = 0; i < 12; i++) L += (Mid(Mt.Lerp(t0, t1, (i + 1) / 12f)) - Mid(Mt.Lerp(t0, t1, i / 12f))).Len; k.Patch(nu, nv, (u, v) => At(Mt.Lerp(a0, a1, u), Mt.Lerp(t0, t1, v), off), Mid((t0 + t1) / 2), R, L); }
        /// <summary>この体にそう板金。角度 a0〜a1、長さ t0〜t1。tip = 下のふちを、まん中でとがらせる量（t の分）、top = 上のふちも</summary>
        public void Ita(Kata k, float a0, float a1, float t0, float t1, float off, float th, float rim, C4 trim, int nu = 6, int nv = 4, float tip = 0, float top = 0, float puff = 0, bool back = false, float up = 0.18f, float nari = 0)
        { k.Ita((u, v) => { float m = 1 - MathF.Abs(2 * u - 1), tt = Mt.Lerp(t0 + top * (1 - m), t1 - tip * (1 - m), v), w = nari * v; return At(Mt.Lerp(a0 + w, a1 - w, u), tt, off); }, Mid((t0 + t1) / 2), nu, nv, th, rim, up, puff, trim, back); }
    }
}
