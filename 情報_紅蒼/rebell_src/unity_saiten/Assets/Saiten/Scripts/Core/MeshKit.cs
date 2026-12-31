using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Saiten
{
    /// <summary>形を、式から組み立てる道具。輪（わ）を並べて筒や体を作り、点の色と法線を付けて 1 つの面にまとめる</summary>
    public sealed class MeshKit
    {
        readonly List<Vector3> p = new List<Vector3>(), n = new List<Vector3>(), bend = new List<Vector3>(); readonly List<Vector2> uv = new List<Vector2>(); readonly List<Color> c = new List<Color>(); readonly List<int> t = new List<int>();
        public Color color = Color.white; public Vector3 bendNow; public Matrix4x4 at = Matrix4x4.identity; public int Count { get { return p.Count; } }

        public int Point(Vector3 q, Vector2 u) { p.Add(at.MultiplyPoint3x4(q)); n.Add(Vector3.zero); uv.Add(u); c.Add(color); bend.Add(bendNow); return p.Count - 1; }
        public void Tri(int a, int b, int d) { t.Add(a); t.Add(b); t.Add(d); }
        public void Quad(int a, int b, int d, int e) { Tri(a, b, d); Tri(a, d, e); }
        public Vector3 this[int i] { get { return p[i]; } set { p[i] = value; } }
        public void Paint(int i, Color k) { c[i] = k; }
        public void Uv(int i, Vector2 u) { uv[i] = u; }
        public void Bend(int i, Vector3 b) { bend[i] = b; }

        public delegate Vector3 Surface(float u, float v);
        /// <summary>式 f(u, v) の面（u = まわり, v = 長さ）。loop = まわりを閉じる（つぎ目の点は 2 重に置く）</summary>
        public int Patch(int nu, int nv, Surface f, System.Func<float, float, Color> paint = null, System.Func<float, float, Vector3> flex = null, bool flip = false)
        {
            int o = p.Count; for (int j = 0; j <= nv; j++) for (int i = 0; i <= nu; i++) { float u = (float)i / nu, v = (float)j / nv; int k = Point(f(u, v), new Vector2(u, v)); if (paint != null) c[k] = paint(u, v); if (flex != null) bend[k] = flex(u, v); }
            for (int j = 0; j < nv; j++) for (int i = 0; i < nu; i++) { int a = o + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; if (flip) Quad(a, b, e, d); else Quad(a, d, e, b); } return o;
        }
        public Vector2 UvAt(int i) { return uv[i]; }
        /// <summary>全部の面を、うらがえす（中から見る面にする）</summary>
        public void Turn() { for (int i = 0; i < t.Count; i += 3) { int k = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = k; } }
        /// <summary>面の向きを自分で決める Patch：点 c から見て外を向くように、うらがえっていたら直す</summary>
        public int Solid(int nu, int nv, Vector3 c, Surface f, System.Func<float, float, Color> paint = null, System.Func<float, float, Vector3> flex = null)
        {
            int from = t.Count, o = Patch(nu, nv, f, paint, flex); var q = at.MultiplyPoint3x4(c); float s = 0; for (int i = from; i < t.Count; i += 3) { Vector3 a = p[t[i]], b = p[t[i + 1]], d = p[t[i + 2]]; s += Vector3.Dot(Vector3.Cross(b - a, d - a), (a + b + d) / 3 - q); }
            if (s < 0) for (int i = from; i < t.Count; i += 3) { int k = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = k; } return o;
        }
        /// <summary>箱（h = 半分の大きさ）。かどを立てるため、6 つの面は点を分けて持つ</summary>
        public int Slab(Vector3 c, Vector3 h) { return Slab(c, h, Quaternion.identity); }
        public int Slab(Vector3 c, Vector3 h, Quaternion q)
        {
            int o = p.Count; for (int a = 0; a < 3; a++) for (int s = -1; s <= 1; s += 2) { Vector3 n = Vector3.zero, u = Vector3.zero, v = Vector3.zero; n[a] = s; u[(a + 1) % 3] = 1; v[(a + 2) % 3] = s; int b = p.Count; for (int j = 0; j < 4; j++) { var e = n + u * ((j & 1) * 2 - 1) + v * ((j >> 1) * 2 - 1); Point(c + q * new Vector3(e.x * h.x, e.y * h.y, e.z * h.z), new Vector2(j & 1, j >> 1)); } Quad(b, b + 1, b + 3, b + 2); } return o;
        }
        /// <summary>だ円の玉</summary>
        public int Ball(Vector3 o, Vector3 r, int nu = 14, int nv = 9) { return Patch(nu, nv, (u, v) => { float a = u * Mathf.PI * 2, b = v * Mathf.PI, s = Mathf.Sin(b); return o + new Vector3(Mathf.Cos(a) * s * r.x, -Mathf.Cos(b) * r.y, Mathf.Sin(a) * s * r.z); }); }
        /// <summary>線にそって太さの変わる筒</summary>
        public int Tube(Vector3[] path, System.Func<float, float> rad, int nu = 10, float flat = 1)
        {
            int L = path.Length - 1, n = L * 3; Vector3[] ways, side; bool twist = false;
            void Rings() { ways = new Vector3[n + 1]; side = new Vector3[n + 1]; for (int k = 0; k <= n; k++) { float x = (float)k / n * L; int i = Mathf.Min((int)x, L - 1); var d = ways[k] = (On(path, i, Mathf.Min(x - i + 0.02f, 1)) - On(path, i, Mathf.Max(x - i - 0.02f, 0))).normalized; side[k] = k > 0 && twist ? Along(side[k - 1], d) : Side(d); } }
            Rings(); for (int k = 1; k <= n; k++) if (Vector3.Dot(side[k], Along(side[k - 1], ways[k])) < 0.75f) twist = true; if (twist) { n = L * 8; Rings(); }      // 真上や真下へ急に曲がる管は、輪を細かくして、前の輪の向きを引きつぐ（ねじれて細くならない）
            return Patch(nu, n, (u, v) => { float x = v * L; int i = Mathf.Min((int)x, L - 1), k = Mathf.RoundToInt(v * n); Vector3 s = side[k], w = Vector3.Cross(ways[k], s); float a = u * Mathf.PI * 2, r = rad(v); return On(path, i, x - i) + (s * Mathf.Cos(a) + w * (Mathf.Sin(a) * flat)) * r; }, null, null, true);
        }
        static Vector3 Side(Vector3 d) { return Vector3.Cross(Mathf.Abs(d.y) > 0.95f ? Vector3.forward : Vector3.up, d).normalized; }
        static Vector3 Along(Vector3 s, Vector3 d) { s -= d * Vector3.Dot(s, d); return s.sqrMagnitude < 1e-6f ? Side(d) : s.normalized; }
        static Vector3 On(Vector3[] q, int i, float t) { return Mathx.Spline(q[Mathf.Max(i - 1, 0)], q[i], q[i + 1], q[Mathf.Min(i + 2, q.Length - 1)], t); }

        /// <summary>1 つの面にまとめる。同じ場所の点は、法線をそろえる（つぎ目が見えない）。hard = そろえない, crisp = 1 ますを 1 色でぬる（色の境目が、にじまない）</summary>
        public Mesh Build(string name, bool hard = false, bool crisp = false)
        {
            for (int i = 0; i < t.Count; i += 3) { Vector3 a = p[t[i]], q = Vector3.Cross(p[t[i + 1]] - a, p[t[i + 2]] - a); n[t[i]] += q; n[t[i + 1]] += q; n[t[i + 2]] += q; }
            if (!hard) { var map = new Dictionary<Vector3Int, Vector3>(); Vector3Int K(Vector3 q) { return new Vector3Int(Mathf.RoundToInt(q.x * 4096), Mathf.RoundToInt(q.y * 4096), Mathf.RoundToInt(q.z * 4096)); } for (int i = 0; i < p.Count; i++) { var k = K(p[i]); map.TryGetValue(k, out var s); map[k] = s + n[i]; } for (int i = 0; i < p.Count; i++) n[i] = map[K(p[i])]; }
            for (int i = 0; i < n.Count; i++) { float l = n[i].magnitude; n[i] = l > 1e-9f ? n[i] / l : Vector3.up; }
            if (crisp) for (int i = 0, k = t.Count; i < k; i += 3) for (int j = 1; j < 3; j++) if (c[t[i + j]] != c[t[i]]) { int q = t[i + j]; p.Add(p[q]); n.Add(n[q]); uv.Add(uv[q]); bend.Add(bend[q]); c.Add(c[t[i]]); t[i + j] = p.Count - 1; }
            var m = new Mesh { name = name, hideFlags = HideFlags.DontSave, indexFormat = p.Count > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 }; m.SetVertices(p); m.SetNormals(n); m.SetUVs(0, uv); m.SetUVs(1, bend); m.SetColors(c); m.SetTriangles(t, 0, true); return m;
        }
    }
}
