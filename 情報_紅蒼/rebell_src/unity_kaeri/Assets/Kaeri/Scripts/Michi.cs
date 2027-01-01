using System.Collections.Generic;
using UnityEngine;

namespace Kaeri
{
    /// <summary>飛ぶ道。48 m ごとの、なめらかな曲がり。船も物も、道のりの長さ s と、左右 x・上下 y で考える</summary>
    public sealed class Michi
    {
        public const float L = 48; public readonly List<Vector3> p = new List<Vector3>(); public readonly List<Quaternion> q = new List<Quaternion>(); public readonly List<Vector2> k = new List<Vector2>(); Vector2 now;
        public float Nagasa { get { return (k.Count - 1) * L; } }
        public Michi(Vector3 at, Quaternion to) { p.Add(at); q.Add(to); }
        /// <summary>m の長さだけのばす。kx・ky = 曲がり（1 m あたりの向きの変わり）</summary>
        public Michi Nobasu(float m, float kx = 0, float ky = 0)
        {
            int n = Mathf.RoundToInt(m / L); for (int i = 0; i < n; i++) { now = Vector2.Lerp(now, new Vector2(kx, ky), 0.3f); int e = p.Count - 1; k.Add(now); float z = L; p.Add(p[e] + q[e] * new Vector3(now.x * z * z / 2, now.y * z * z / 2, z)); q.Add(q[e] * Quaternion.LookRotation(new Vector3(now.x * z, now.y * z, 1))); } return this;
        }
        /// <summary>横の傾きを、水平へもどす（長い道で、ねじれがたまらないように）</summary>
        public Michi Suihei() { for (int i = 0; i < q.Count; i++) { var f = q[i] * Vector3.forward; if (Mathf.Abs(f.y) < 0.95f) q[i] = Quaternion.LookRotation(f, Vector3.up); } return this; }
        public void At(float s, out Vector3 o, out Quaternion r)
        {
            int i = Mathf.Clamp((int)(s / L), 0, k.Count - 1); float z = s - i * L; var c = k[i]; o = p[i] + q[i] * new Vector3(c.x * z * z / 2, c.y * z * z / 2, z); r = q[i] * Quaternion.LookRotation(new Vector3(c.x * z, c.y * z, 1));
        }
        public Vector3 W(float s, float x, float y) { At(s, out var o, out var r); return o + r * new Vector3(x, y, 0); }
        public Vector3 W(float s, Vector2 v) { return W(s, v.x, v.y); }
        public Vector2 Magari(float s) { return k[Mathf.Clamp((int)(s / L), 0, k.Count - 1)]; }
    }

    /// <summary>道しるべ（蒼の線）。通れる所を、点でつなぐ</summary>
    public sealed class Shirube
    {
        public readonly List<Vector3> t = new List<Vector3>();      // x, y, s
        public void Add(float s, float x, float y) { int i = t.Count; while (i > 0 && t[i - 1].z > s) i--; t.Insert(i, new Vector3(x, y, s)); }
        public Vector2 At(float s)
        {
            int n = t.Count; if (n == 0) return Vector2.zero; if (s <= t[0].z) return t[0]; if (s >= t[n - 1].z) return t[n - 1]; int a = 0, b = n - 1; while (b - a > 1) { int m = (a + b) / 2; if (t[m].z <= s) a = m; else b = m; } float u = (s - t[a].z) / Mathf.Max(1, t[b].z - t[a].z); return Vector2.Lerp(t[a], t[b], u * u * (3 - 2 * u));
        }
    }

    public static class Ran
    {
        public static float H(int a, int b = 0) { uint h = (uint)(a * 374761393 + b * 668265263); h = (h ^ h >> 13) * 1274126177u; return ((h ^ h >> 16) & 0xffffff) / 16777216f; }
        public static float N(float x, float y = 0) { int i = Mathf.FloorToInt(x), j = Mathf.FloorToInt(y); float u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return Mathf.Lerp(Mathf.Lerp(H(i, j), H(i + 1, j), u), Mathf.Lerp(H(i, j + 1), H(i + 1, j + 1), u), v) * 2 - 1; }
        public static float F(float x, float y, int o) { float r = 0, a = 1; for (int i = 0; i < o; i++) { r += N(x, y) * a; x = x * 2.03f + 17.1f; y = y * 2.03f + 9.7f; a *= 0.5f; } return r; }
    }
}
