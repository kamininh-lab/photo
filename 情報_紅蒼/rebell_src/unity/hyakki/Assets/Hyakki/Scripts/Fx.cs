using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Hyakki
{
    /// <summary>光・墨・けむり・花びら。毎コマ、全部の板を 1 つの面に組んで描く。形の番号は Fx.shader（0 ぼけ、1 筋、2 輪、3 墨、4 花びら、5 けむり、6 急所、7 呪陣、8 星、9 帯）</summary>
    public sealed class Fx
    {
        struct T { public Vector3 p, v; public float t, life, s0, s1, rot, spin, drag, g, seed; public Color c; public int k; }
        T[] a = new T[1400]; int n; readonly Mesh m; readonly List<Vector3> P = new List<Vector3>(); readonly List<Color> C = new List<Color>(); readonly List<Vector4> U = new List<Vector4>(); readonly List<int> I = new List<int>(); readonly GameObject go;
        struct Ima { public Vector3 p, n; public float s, rot; public Color c; public int k; public bool mukau; } readonly List<Ima> ima = new List<Ima>();
        public Fx() { go = new GameObject("fx") { hideFlags = HideFlags.DontSave }; m = new Mesh { hideFlags = HideFlags.DontSave, indexFormat = IndexFormat.UInt32 }; m.MarkDynamic(); go.AddComponent<MeshFilter>().sharedMesh = m; var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = Hako.Mat("Fx"); r.shadowCastingMode = ShadowCastingMode.Off; }
        public void Clear() { n = 0; ima.Clear(); obi.Clear(); }
        public void Add(int k, Vector3 p, Vector3 v, float life, float s0, float s1, Color c, float g = 0, float drag = 0, float spin = 0) { if (n >= a.Length) return; a[n++] = new T { k = k, p = p, v = v, life = life, s0 = s0, s1 = s1, c = c, g = g, drag = drag, spin = spin, rot = M.R(0, 6.28f), seed = M.R() }; }
        /// <summary>このコマだけの板</summary>
        public void Now(int k, Vector3 p, float s, Color c, float rot = 0) { ima.Add(new Ima { k = k, p = p, s = s, c = c, rot = rot }); }
        /// <summary>向きの決まった板（呪陣）</summary>
        public void Ita(int k, Vector3 p, Vector3 nn, float s, Color c, float rot = 0) { ima.Add(new Ima { k = k, p = p, s = s, c = c, rot = rot, n = nn, mukau = true }); }
        struct Obi { public List<Vector3> p; public float w; public Color c; public float seed; } readonly List<Obi> obi = new List<Obi>();
        /// <summary>帯（矢の尾）。先頭が新しい所</summary>
        public void Tape(List<Vector3> p, float w, Color c, float seed = 0) { if (p.Count > 1) obi.Add(new Obi { p = p, w = w, c = c, seed = seed }); }
        public void Step(float dt)
        {
            for (int i = 0; i < n; i++) { a[i].t += dt; if (a[i].t >= a[i].life) { a[i] = a[--n]; i--; continue; } a[i].v.y -= a[i].g * dt; a[i].v *= Mathf.Exp(-a[i].drag * dt); a[i].p += a[i].v * dt; a[i].rot += a[i].spin * dt; }
        }
        void Q(Vector3 p, Vector3 r, Vector3 u, Color c, int k, float seed) { int o = P.Count; P.Add(p - r - u); P.Add(p + r - u); P.Add(p + r + u); P.Add(p - r + u); for (int i = 0; i < 4; i++) { C.Add(c); U.Add(new Vector4(i == 1 || i == 2 ? 1 : -1, i > 1 ? 1 : -1, k, seed)); } I.Add(o); I.Add(o + 1); I.Add(o + 2); I.Add(o); I.Add(o + 2); I.Add(o + 3); }
        public void Draw(Camera cam)
        {
            P.Clear(); C.Clear(); U.Clear(); I.Clear(); Vector3 R = cam.transform.right, Up = cam.transform.up, E = cam.transform.position;
            foreach (var b in obi) { float L = b.p.Count - 1; int o = P.Count; for (int i = 0; i < b.p.Count; i++) { var d = b.p[Mathf.Max(i - 1, 0)] - b.p[Mathf.Min(i + 1, b.p.Count - 1)]; var s = Vector3.Cross(d, E - b.p[i]).normalized * b.w * (0.35f + 0.65f * Mathf.Min(1, i / 4f)) * (1 - 0.6f * i / L); var c = b.c * ((1 - i / L) * M.Ss(1.6f, 9, (E - b.p[i]).magnitude)); c.a = 0; P.Add(b.p[i] - s); P.Add(b.p[i] + s); C.Add(c); C.Add(c); U.Add(new Vector4(i * 0.12f, -1, 9, b.seed)); U.Add(new Vector4(i * 0.12f, 1, 9, b.seed)); if (i > 0) { int q = o + i * 2; I.Add(q - 2); I.Add(q - 1); I.Add(q + 1); I.Add(q - 2); I.Add(q + 1); I.Add(q); } } } obi.Clear();
            for (int i = 0; i < n; i++)
            {
                ref var q = ref a[i]; float t = q.t / q.life, s = Mathf.Lerp(q.s0, q.s1, 1 - (1 - t) * (1 - t)); var c = q.c; float f = Mathf.Min(1, t * 12) * (1 - t * t); c.r *= f; c.g *= f; c.b *= f; if (q.c.a > 0) { c = q.c; c.a *= f; }
                if (q.k == 1) { var d = q.v.sqrMagnitude > 0.01f ? q.v.normalized : Up; var w = Vector3.Cross(d, E - q.p).normalized; Q(q.p, d * s * (1 + q.v.magnitude * 0.03f), w * s * 0.10f, c, 1, q.seed); }
                else { float co = Mathf.Cos(q.rot), si = Mathf.Sin(q.rot); float y = q.k == 4 ? 0.35f + 0.65f * Mathf.Abs(Mathf.Sin(q.rot * 1.7f + q.seed * 6)) : 1; Q(q.p, (R * co + Up * si) * s, (Up * co - R * si) * s * y, c, q.k, q.seed); }
            }
            foreach (var q in ima) { Vector3 r = R, u = Up; if (q.mukau) { r = Vector3.Cross(Mathf.Abs(q.n.y) > 0.95f ? Vector3.forward : Vector3.up, q.n).normalized; u = Vector3.Cross(q.n, r); } float co = Mathf.Cos(q.rot), si = Mathf.Sin(q.rot); Q(q.p, (r * co + u * si) * q.s, (u * co - r * si) * q.s, q.c, q.k, 0.5f); } ima.Clear();
            m.Clear(); m.SetVertices(P); m.SetColors(C); m.SetUVs(0, U); m.SetTriangles(I, 0, false); m.bounds = new Bounds(Vector3.zero, Vector3.one * 9000);
        }
        // ---------- よく使う組 ----------
        static readonly Color MUR = new Color(0.70f, 0.30f, 1.25f, 0), AKA = new Color(1.3f, 0.16f, 0.62f, 0), SUMI = new Color(0.035f, 0.015f, 0.06f, 0.94f);
        /// <summary>急所を射ぬいた</summary>
        public float usu = 1; /* 続けて射ぬく間は、輪の光を弱く */
        public void Nuku(Vector3 p, Vector3 d, float s)
        {
            Add(8, p, Vector3.zero, 0.30f, 2.6f * s, 5 * s, new Color(0.9f, 0.42f, 0.95f, 0) * usu); Add(2, p, Vector3.zero, 0.5f, 1.2f * s, 9 * s, MUR * 0.8f * usu); Add(2, p, Vector3.zero, 0.75f, 0.6f * s, 14 * s, AKA * 0.6f * usu); for (int i = 0; i < 26; i++) Add(1, p, d * M.R(6, 34) * s + M.Ball(15 * s), M.R(0.3f, 0.85f), 1.0f * s, 0.25f * s, i % 3 == 0 ? AKA : MUR * 1.5f, 7, 1.6f);
            for (int i = 0; i < 15; i++) Add(3, p + M.Ball(1.2f * s), d * M.R(2, 15) * s + M.Ball(8 * s), M.R(0.5f, 1.3f), M.R(0.5f, 1.5f) * s, M.R(1.4f, 3.2f) * s, SUMI, 5, 1.4f, M.R(-2, 2)); for (int i = 0; i < 16; i++) Add(4, p + M.Ball(s), M.Ball(7 * s) + Vector3.up * 3, M.R(1.2f, 2.6f), 0.22f * s, 0.16f * s, new Color(0.95f, 0.10f, 0.20f, 1), 1.2f, 0.9f, M.R(-7, 7));
        }
        public void Hajiku(Vector3 p, Vector3 d) { Add(8, p, Vector3.zero, 0.2f, 1.6f, 3, new Color(1.5f, 1.2f, 0.8f, 0)); for (int i = 0; i < 18; i++) Add(1, p, -d * M.R(2, 14) + M.Ball(12), M.R(0.2f, 0.6f), 0.6f, 0.1f, new Color(1.5f, 0.9f, 0.4f, 0), 14, 1); }
        public void Sibuki(Vector3 p, float s) { for (int i = 0; i < 18; i++) { float w = M.R(0, 6.28f); Add(5, p + M.V(Mathf.Cos(w), 0, Mathf.Sin(w)) * M.R(0, 1.4f * s), M.V(Mathf.Cos(w) * 2.5f, M.R(3, 9), Mathf.Sin(w) * 2.5f) * Mathf.Sqrt(s), M.R(0.7f, 1.4f), 0.6f * s, 2.1f * s, new Color(0.80f, 0.76f, 1, 0.45f), 9, 0.6f); } for (int i = 0; i < 12; i++) Add(0, p, M.Ball(5) * Mathf.Sqrt(s) + Vector3.up * M.R(3, 9), M.R(0.5f, 1.1f), 0.16f * s, 0.05f, new Color(0.8f, 0.7f, 1.2f, 0), 12); }
        public void Kemuri(Vector3 p, float s, int k = 8) { for (int i = 0; i < k; i++) Add(5, p + M.Ball(s * 0.6f), M.Ball(s) + Vector3.up * s * 0.6f, M.R(0.9f, 2), s * 0.8f, s * 2.2f, new Color(0.16f, 0.07f, 0.26f, 0.6f), 0, 1, M.R(-1, 1)); }
    }
}
