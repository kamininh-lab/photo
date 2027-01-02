using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Hyakki
{
    /// <summary>城跡・村・浜・海・空。島の灯（村 5 つ）と、月、もや、波紋、夜明けもここ</summary>
    public sealed class Keshiki
    {
        public readonly Transform root, hara; readonly Material ishi, tsuchi, ki, toro, umi; readonly Material[] mura = new Material[5]; public readonly Vector3[] muraC = new Vector3[5]; readonly float[] hi = { 1, 1, 1, 1, 1 }; public readonly bool[] tomoru = { true, true, true, true, true }; public float yoake, yoakeTo, moya = 0.00125f, moyaTo = 0.00125f, time; public float sizu, sizuTo; public bool naka; readonly Vector4[] nami = new Vector4[6]; int namiI; readonly Fx fx; readonly Light light; public static readonly Vector3 TSUKI = new Vector3(0.20f, 0.30f, 1).normalized, HIKARI = new Vector3(-0.55f, 0.72f, -0.42f).normalized;
        static float[] X, Z; static float[,] Y;
        public Keshiki(Fx fx)
        {
            this.fx = fx; root = new GameObject("keshiki") { hideFlags = HideFlags.DontSave }.transform; hara = new GameObject("hara") { hideFlags = HideFlags.DontSave }.transform; Material Mt(float sen, float fuchi) { var m = Hako.Mat("Toon"); m.SetFloat("_Sen", sen); m.SetColor("_Fuchi", new Color(0.60f, 0.42f, 0.92f, fuchi)); return m; }
            ishi = Mt(0.8f, 0.5f); tsuchi = Mt(0, 0.12f); ki = Mt(0.8f, 0.45f); toro = Mt(1, 0.6f); umi = Hako.Mat("Umi"); foreach (var n in new[] { "isigaki", "yuka", "torii" }) Hako.Oku(n, root, ishi, false, true); Hako.Oku("chi", root, tsuchi); Takasa(); Hako.Oku("umi", root, umi); Hako.Oku("toro", root, toro, false, true); foreach (var n in new[] { "miki", "konoha", "mori", "yasi" }) Hako.Oku(n, root, ki, false, n == "miki" || n == "konoha"); Hako.Oku("iwaba", root, ishi);
            for (int i = 0; i < 5; i++) { mura[i] = Mt(0.8f, 0.4f); Hako.Oku("mura" + i, root, mura[i]); var k = Hako.Get("mura" + i); muraC[i] = k.m.bounds.center + k.pv; }
            var g = new GameObject("sora") { hideFlags = HideFlags.DontSave }; g.transform.SetParent(root, false); var ms = new Mesh { hideFlags = HideFlags.DontSave }; var sv = new Vector3[8]; for (int i = 0; i < 8; i++) sv[i] = new Vector3((i & 1) * 2 - 1, (i >> 1 & 1) * 2 - 1, (i >> 2 & 1) * 2 - 1); ms.vertices = sv; ms.triangles = new[] { 0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3 }; ms.bounds = new Bounds(Vector3.zero, Vector3.one * 9000); g.AddComponent<MeshFilter>().sharedMesh = ms; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = Hako.Mat("Sora"); r.shadowCastingMode = ShadowCastingMode.Off;
            var l = new GameObject("tsuki") { hideFlags = HideFlags.DontSave }; light = l.AddComponent<Light>(); light.type = LightType.Directional; light.shadows = LightShadows.Hard; light.transform.rotation = Quaternion.LookRotation(-HIKARI); light.shadowBias = 0.03f; Haranaka(); hara.gameObject.SetActive(false);
        }
        static void Takasa() { var P = Hako.chi; if (P == null) return; List<float> C(System.Func<Vector3, float> f) { var L = new List<float>(); foreach (var p in P) L.Add(f(p)); L.Sort(); var o = new List<float>(); foreach (var v in L) if (o.Count == 0 || v - o[o.Count - 1] > 0.2f) o.Add(v); return o; } X = C(p => p.x).ToArray(); Z = C(p => p.z).ToArray(); Y = new float[X.Length, Z.Length]; foreach (var p in P) Y[In(X, p.x + 0.1f), In(Z, p.z + 0.1f)] = p.y; }
        static int In(float[] a, float v) { int i = System.Array.BinarySearch(a, v); if (i < 0) i = ~i - 1; return Mathf.Clamp(i, 0, a.Length - 1); }
        /// <summary>地面の高さ</summary>
        public static float H(float x, float z) { if (Y == null || x < X[0] || x > X[X.Length - 1] || z > Z[Z.Length - 1] || z < Z[0]) return -16; int i = Mathf.Min(In(X, x), X.Length - 2), j = Mathf.Min(In(Z, z), Z.Length - 2); float u = (x - X[i]) / (X[i + 1] - X[i]), v = (z - Z[j]) / (Z[j + 1] - Z[j]); return Mathf.Lerp(Mathf.Lerp(Y[i, j], Y[i + 1, j], u), Mathf.Lerp(Y[i, j + 1], Y[i + 1, j + 1], u), v); }
        public void Hamon(Vector3 p, float s) { nami[namiI] = new Vector4(p.x, p.z, 1, s); namiI = (namiI + 1) % 6; }
        public void Akari(int n) { for (int i = 0; i < 5; i++) tomoru[i] = i < n; }
        public int Kesu() { int[] jun = { 0, 4, 1, 3, 2 }; foreach (int i in jun) if (tomoru[i]) { tomoru[i] = false; return i; } return -1; }

        // ---------- 腹の中 ----------
        public const float HZ = 60, HY = 3000; public const int MAKU = 10; public struct Maku { public float s, r, rot; public Vector2 o; public Transform t; } public readonly Maku[] maku = new Maku[MAKU]; public Transform shinzo; Material niku, hone, kokoro; public const float NAGASA = 690;
        public static Vector3 Michi(float s) { return new Vector3(Mathf.Sin(s * 0.011f) * 34, HY + Mathf.Sin(s * 0.017f + 1) * 20, s); }
        public static void Waku(float s, out Vector3 f, out Vector3 r, out Vector3 u) { f = (Michi(s + 1) - Michi(s - 1)).normalized; r = Vector3.Cross(Vector3.up, f).normalized; u = Vector3.Cross(f, r); }
        static Mesh Me(List<Vector3> P, List<Color> C, List<int> T) { var m = new Mesh { hideFlags = HideFlags.DontSave, indexFormat = IndexFormat.UInt32 }; m.SetVertices(P); m.SetColors(C); m.SetTriangles(T, 0); m.RecalculateNormals(); m.RecalculateBounds(); return m; }
        Transform Oku(Mesh m, Material mt, string n) { var g = new GameObject(n) { hideFlags = HideFlags.DontSave }; g.transform.SetParent(hara, false); g.AddComponent<MeshFilter>().sharedMesh = m; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = mt; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false; return g.transform; }
        void Haranaka()
        {
            M.seed = 777; niku = Hako.Mat("Toon"); niku.SetFloat("_Men", 0); niku.SetFloat("_Sen", 0); niku.SetFloat("_Hibi", 1.5f); niku.SetFloat("_HibiS", 0.16f); niku.SetColor("_Fuchi", new Color(1, 0.16f, 0.5f, 0.35f)); niku.SetColor("_Kage", new Color(0.55f, 0.36f, 0.62f, 1)); hone = Hako.Mat("Toon"); hone.SetFloat("_HibiS", 1.5f); hone.SetFloat("_Akari", 0.48f); hone.SetColor("_Fuchi", new Color(0.62f, 0.14f, 0.42f, 0.55f)); kokoro = Hako.Mat("Toon"); kokoro.SetFloat("_Hibi", 2.2f); kokoro.SetFloat("_HibiS", 1.1f);
            var P = new List<Vector3>(); var C = new List<Color>(); var T = new List<int>(); const int N = 34; int K = 150; for (int k = 0; k <= K; k++) { float s = -60 + (NAGASA + 110) * k / K; Waku(s, out _, out var r, out var u); var c = Michi(s); float end = Mathf.Sqrt(Mathf.Clamp01((NAGASA + 50 - s) / 40)); for (int i = 0; i < N; i++) { float a = i * 6.28318f / N, n = Mathf.PerlinNoise(Mathf.Cos(a) * 1.6f + 9, Mathf.Sin(a) * 1.6f + s * 0.05f); float R = (17 + 7 * n + 2.2f * Mathf.Sin(s * 0.38f)) * end; P.Add(c + (r * Mathf.Cos(a) + u * Mathf.Sin(a)) * R); C.Add(Color.Lerp(new Color(0.20f, 0.05f, 0.13f, 0), new Color(0.40f, 0.10f, 0.20f, 0), n)); if (k < K) { int q = k * N + i, w = k * N + (i + 1) % N; T.Add(q); T.Add(w); T.Add(w + N); T.Add(q); T.Add(w + N); T.Add(q + N); } } } Oku(Me(P, C, T), niku, "kabe");
            for (int i = 0; i < 26; i++) { float s = 14 + i * 26; var t = Hako.Oku("rokkotsu", hara, hone); Waku(s, out var f, out _, out var u); t.localPosition = Michi(s); t.localRotation = Quaternion.LookRotation(f, u) * Quaternion.Euler(0, 0, M.R(-25, 25)); t.localScale = Vector3.one * 17.5f; }
            for (int i = 0; i < MAKU; i++)
            {
                float s = 90 + i * 57; float r = Mathf.Lerp(7.2f, 4.6f, i / (MAKU - 1f)), w = M.R(0, 6.28f) + i * 2.2f, d = Mathf.Lerp(3, 9.5f, i / (MAKU - 1f)); var o = new Vector2(Mathf.Cos(w), Mathf.Sin(w)) * d; P.Clear(); C.Clear(); T.Clear(); const int A = 72, B = 9; for (int b = 0; b <= B; b++) for (int a = 0; a < A; a++) { float an = a * 6.28318f / A, v = b / (float)B; var inn = o + new Vector2(Mathf.Cos(an), Mathf.Sin(an)) * (r + 0.5f + 0.9f * Mathf.PerlinNoise(a * 0.5f, i * 7)); var ou = new Vector2(Mathf.Cos(an), Mathf.Sin(an)) * 27; var q = Vector2.Lerp(inn, ou, v * v); P.Add(new Vector3(q.x, q.y, Mathf.Sin(v * 3.1f) * 5 + 2.4f * Mathf.PerlinNoise(q.x * 0.25f + i, q.y * 0.25f))); C.Add(Color.Lerp(new Color(1.0f, 0.26f, 0.42f, 1.0f), new Color(0.23f, 0.05f, 0.14f, 0), Mathf.Sqrt(v) * 2.2f)); if (b < B) { int p = b * A + a, n = b * A + (a + 1) % A; T.Add(p); T.Add(n); T.Add(n + A); T.Add(p); T.Add(n + A); T.Add(p + A); } }
                var t = Oku(Me(P, C, T), niku, "maku"); Waku(s, out var f, out _, out var u); t.localPosition = Michi(s); t.localRotation = Quaternion.LookRotation(f, u); maku[i] = new Maku { s = s, r = r, o = o, t = t, rot = i < 4 ? 0 : (i % 2 == 0 ? 16 : -16) };
            }
            shinzo = Hako.Oku("shinzo", hara, kokoro); shinzo.localPosition = Michi(NAGASA); shinzo.localRotation = Quaternion.Euler(0, 180, 0); shinzo.localScale = Vector3.one * 5;
        }
        /// <summary>幕の穴の中心（道からのずれ）</summary>
        public Vector2 Ana(int i) { float a = maku[i].rot * time * Mathf.Deg2Rad, c = Mathf.Cos(a), s = Mathf.Sin(a); var o = maku[i].o; return new Vector2(o.x * c - o.y * s, o.x * s + o.y * c); }

        public void Step(float dt, Camera cam)
        {
            time += dt; if (root.gameObject.activeSelf == naka) { root.gameObject.SetActive(!naka); hara.gameObject.SetActive(naka); } yoake = Mathf.MoveTowards(yoake, yoakeTo, dt * 0.22f); moya = Mathf.Lerp(moya, moyaTo, M.K(0.8f, dt)); sizu = Mathf.MoveTowards(sizu, sizuTo, dt * (sizuTo > sizu ? 2.5f : 0.9f)); Shader.SetGlobalFloat("_Sizu", sizu); Shader.SetGlobalVector("_Tsuki", new Vector4(TSUKI.x, TSUKI.y, TSUKI.z, 0.155f)); Shader.SetGlobalVector("_Yoru", new Vector4(yoake, naka ? 0.0075f : moya * (1 - yoake * 0.35f), naka ? 1 : 0, time)); var h = HIKARI; if (naka) h = (-cam.transform.forward + Vector3.up * 0.5f).normalized; Shader.SetGlobalVector("_Hikari", h);
            for (int i = 0; i < 6; i++) { nami[i].z += dt * 15; nami[i].w = Mathf.Max(0, nami[i].w - dt * 0.35f); } Shader.SetGlobalVectorArray("_Nami", nami); toro.SetFloat("_Kagayaki", 0.9f + 0.25f * Mathf.PerlinNoise(time * 3, 0));
            if (naka) { for (int i = 0; i < MAKU; i++) { Waku(maku[i].s, out var f, out _, out var u); maku[i].t.localRotation = Quaternion.LookRotation(f, u) * Quaternion.Euler(0, 0, maku[i].rot * time); } float b = Mathf.Repeat(time * 1.25f, 1); b = Mathf.Exp(-b * 7) + 0.6f * Mathf.Exp(-Mathf.Abs(b - 0.28f) * 14); shinzo.localScale = Vector3.one * (5 + b * 0.7f); return; }
            for (int i = 0; i < 5; i++) { hi[i] = Mathf.MoveTowards(hi[i], tomoru[i] ? 1 : 0, dt * 0.9f); float k = hi[i] * (0.94f + 0.06f * Mathf.PerlinNoise(time * 2.2f, i * 9)); mura[i].SetFloat("_Kagayaki", k * 1.25f); if (k > 0.02f) fx.Now(0, muraC[i] + Vector3.up * 2, 15, new Color(0.42f, 0.24f, 0.08f, 0) * (k * (1 - yoake * 0.8f))); }
            fx.Now(0, new Vector3(-6.3f, 45.1f, 2.9f), 1.9f, new Color(0.45f, 0.26f, 0.09f, 0) * (1 - yoake * 0.7f)); if (M.R() < dt * 5) { var p = cam.transform.position + cam.transform.forward * M.R(5, 30) + M.Ball(12); fx.Add(0, p, new Vector3(M.R(-0.6f, 0.2f), M.R(0, 0.4f), M.R(-0.5f, 0.1f)), 5, 0.05f, 0.03f, new Color(0.7f, 0.45f, 1.0f, 0) * (1 - yoake)); }
        }
    }
}
