// 立体の面を組む道具。Unity も、クラウドの下見も、この点の列をそのまま描く
using System;
using System.Runtime.InteropServices;

namespace Hama
{
    /// <summary>点ひとつ（32 バイト）。n = 向き、c = 色、k = 面の番号|光る強さ|ゆれ|種類</summary>
    [StructLayout(LayoutKind.Sequential)] public struct Ten3 { public float x, y, z; public uint n, c; public float u, v; public uint k; }

    public struct V3
    {
        public float x, y, z; public V3(float x, float y, float z) { this.x = x; this.y = y; this.z = z; }
        public static V3 operator +(V3 a, V3 b) { return new V3(a.x + b.x, a.y + b.y, a.z + b.z); } public static V3 operator -(V3 a, V3 b) { return new V3(a.x - b.x, a.y - b.y, a.z - b.z); } public static V3 operator *(V3 a, float k) { return new V3(a.x * k, a.y * k, a.z * k); }
        public static float Dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; } public static V3 Cross(V3 a, V3 b) { return new V3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
        public float Len { get { return M.Sqrt(x * x + y * y + z * z); } } public V3 Norm { get { float l = Len; return l < 1e-5f ? new V3(0, 1, 0) : this * (1 / l); } } public static V3 Lerp(V3 a, V3 b, float t) { return a + (b - a) * t; }
    }

    /// <summary>四角を足していく入れもの。点 4 つで四角ひとつ</summary>
    public sealed class Kata
    {
        public Ten3[] t; public int n; public readonly string na; public readonly bool ugoku; public int ban;      // ban = 中身が変わった回数
        public Kata(string na, bool ugoku, int kap = 4096) { this.na = na; this.ugoku = ugoku; t = new Ten3[kap]; }
        public void Clear() { n = 0; ban++; }
        // いまの絵の具
        public int men; public uint iro = 0xffffffffu; public float hikaru, yure; public int kind; public float uv = .5f; public float kage = .62f;      // uv = 1 の長さに面を何枚ぶん貼るか、kage = 足もとの暗さ
        public Kata Men(int m, int rgb = 0xffffff, float hikaru = 0, int kind = 0, float yure = 0) { men = m; iro = E.C(rgb); this.hikaru = hikaru; this.kind = kind; this.yure = yure; return this; }
        public static uint Muki(V3 v) { return B(v.x) | B(v.y) << 8 | B(v.z) << 16 | 0xff000000u; } static uint B(float a) { return (uint)(M.Clamp(a * .5f + .5f, 0, 1) * 255 + .5f); }
        public static uint K(int men, float hikaru, float yure, int kind) { return (uint)(men & 255) | (uint)(M.C1(hikaru) * 255 + .5f) << 8 | (uint)(M.C1(yure) * 255 + .5f) << 16 | (uint)(kind & 255) << 24; }
        public static uint Kura(uint c, float k) { if (k >= 1) return c; return (uint)((c & 255) * k) | (uint)((c >> 8 & 255) * k) << 8 | (uint)((c >> 16 & 255) * k) << 16 | c & 0xff000000u; }
        public void P(V3 p, uint nn, uint c, float u, float v, uint k) { if (n == t.Length) Array.Resize(ref t, n * 2); var q = new Ten3 { x = p.x, y = p.y, z = p.z, n = nn, c = c, u = u, v = v, k = k }; t[n++] = q; }

        /// <summary>四角。a 左下、b 右下、c 右上、d 左上（見る側から）。uv は (u0,v0)〜(u1,v1)</summary>
        public void Q(V3 a, V3 b, V3 c, V3 d, float u0, float v0, float u1, float v1, float sitaKage = 1, float sway0 = 0, float sway1 = 0)
        {
            var nr = V3.Cross(d - a, b - a).Norm; uint nn = Muki(nr), lo = Kura(iro, sitaKage), k0 = K(men, hikaru, sway0, kind), k1 = K(men, hikaru, sway1, kind); P(a, nn, lo, u0, v0, k0); P(b, nn, lo, u1, v0, k0); P(c, nn, iro, u1, v1, k1); P(d, nn, iro, u0, v1, k1);
        }
        /// <summary>長さに合わせて、面の絵をくり返して貼る</summary>
        public void R(V3 a, V3 b, V3 c, V3 d, float sitaKage = 1, float u = 0, float v = 0) { Q(a, b, c, d, u, v, u + (b - a).Len * uv, v + (d - a).Len * uv, sitaKage); }
        /// <summary>箱。手前・奥・左右・上の面。ue = 上の面の番号（-1 なら同じ）</summary>
        public void Hako(float x0, float y0, float z0, float x1, float y1, float z1, int ue = -1, bool sita = false)
        {
            V3 a = new V3(x0, y0, z0), b = new V3(x1, y0, z0), c = new V3(x1, y1, z0), d = new V3(x0, y1, z0), e = new V3(x0, y0, z1), f = new V3(x1, y0, z1), g = new V3(x1, y1, z1), h = new V3(x0, y1, z1); float k = kage;
            R(a, b, c, d, k, x0 * uv, y0 * uv); R(f, e, h, g, k); R(e, a, d, h, k, z0 * uv, y0 * uv); R(b, f, g, c, k, z0 * uv, y0 * uv); int m = men; if (ue >= 0) men = ue; R(d, c, g, h, 1, x0 * uv, z0 * uv); men = m; if (sita) R(e, f, b, a, k);
        }
        /// <summary>棒。p から q へ、太さ r0 → r1、角の数 kado</summary>
        public void Bou(V3 p, V3 q, float r0, float r1, int kado = 6, bool huta = false)
        {
            var ax = (q - p).Norm; var s = Math.Abs(ax.y) < .9f ? V3.Cross(ax, new V3(0, 1, 0)).Norm : V3.Cross(ax, new V3(0, 0, 1)).Norm; var w = V3.Cross(s, ax); float L = (q - p).Len; uint k = K(men, hikaru, yure, kind);
            for (int i = 0; i < kado; i++)
            {
                float a0 = i * 2 * M.PI / kado, a1 = (i + 1) * 2 * M.PI / kado; V3 d0 = s * M.Cos(a0) + w * M.Sin(a0), d1 = s * M.Cos(a1) + w * M.Sin(a1); float u0 = (float)i / kado, u1 = (float)(i + 1) / kado, h = L * uv; P(p + d0 * r0, Muki(d0), iro, u0, 0, k); P(p + d1 * r0, Muki(d1), iro, u1, 0, k); P(q + d1 * r1, Muki(d1), iro, u1, h, k); P(q + d0 * r1, Muki(d0), iro, u0, h, k);
                if (huta) { uint nn = Muki(ax); P(q, nn, iro, .5f, .5f, k); P(q + d0 * r1, nn, iro, .5f + .5f * M.Cos(a0), .5f + .5f * M.Sin(a0), k); P(q + d1 * r1, nn, iro, .5f + .5f * M.Cos(a1), .5f + .5f * M.Sin(a1), k); P(q, nn, iro, .5f, .5f, k); }
            }
        }
        /// <summary>立てた板。(x, y, z) = 下のまん中。kaku = y 軸まわりの向き</summary>
        public void Ita(float x, float y, float z, float w, float h, float kaku = 0, float yureUe = 0, float u0 = 0, float u1 = 1, float v0 = 0, float v1 = 1, float sita = .8f) { float c = M.Cos(kaku) * w * .5f, s = M.Sin(kaku) * w * .5f; Q(new V3(x - c, y, z - s), new V3(x + c, y, z + s), new V3(x + c, y + h, z + s), new V3(x - c, y + h, z - s), u0, v0, u1, v1, sita, 0, yureUe); }
        /// <summary>電線・綱。たるんだ帯</summary>
        public void Tuna(V3 a, V3 b, float tarumi, float w, int n = 10) { V3 p = a; for (int i = 1; i <= n; i++) { float t = (float)i / n; var q = V3.Lerp(a, b, t); q.y -= tarumi * 4 * t * (1 - t); Bou(p, q, w, w, 3); p = q; } }
    }
}
