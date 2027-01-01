using UnityEngine;

namespace Ryugu
{
    /// <summary>海の光をつかさどる。いまの Mood を塗り方（シェーダー）へ渡し、奥の水の色・水面・光の柱・ただよう粒を出す</summary>
    [ExecuteAlways, DefaultExecutionOrder(-50)]
    public sealed class Sea : MonoBehaviour
    {
        public static Sea I { get; private set; }
        public Shader back, surface, shaft, snow; [Tooltip("水面の高さ（m）")] public float level = 0;
        [Range(0, 5), Tooltip("見本として見る場面（0 朝の草原 〜 5 水面へ）")] public float preview = 0; [Tooltip("太陽の向き（左右・高さ。度）")] public Vector2 sun = new Vector2(28, 62);
        [System.NonSerialized] public Mood mood = Mood.Meadow; [System.NonSerialized] public bool driven;
        /// <summary>海の時計（秒）。絵のゆれは全部これで動く</summary>
        [System.NonSerialized] public float clock;
        /// <summary>水の中か（顔を出したら false）</summary>
        [System.NonSerialized] public bool under = true;
        GameObject root; Material mBack, mSurf, mShaft, mSnow; readonly Vector4[] swim = new Vector4[4];
        static readonly int ON = Shader.PropertyToID("_SeaOn"), TOP = Shader.PropertyToID("_SeaTop"), MID = Shader.PropertyToID("_SeaMid"), LOW = Shader.PropertyToID("_SeaLow"), ABS = Shader.PropertyToID("_SeaAbs"), SUN = Shader.PropertyToID("_SeaSun"), CAU = Shader.PropertyToID("_SeaCau"), LIT = Shader.PropertyToID("_SeaLit"), CT = Shader.PropertyToID("_CauT"), BT = Shader.PropertyToID("_BrushT"), SW = Shader.PropertyToID("_Swim");

        public Vector3 SunDir { get { return Quaternion.Euler(0, sun.x, 0) * new Vector3(0, Mathf.Sin(sun.y * Mathf.Deg2Rad), Mathf.Cos(sun.y * Mathf.Deg2Rad)); } }

        void OnEnable()
        {
            I = this; root = new GameObject("Sea (made at run time)") { hideFlags = HideFlags.HideAndDontSave }; mBack = Mat(back); mSurf = Mat(surface); mShaft = Mat(shaft); mSnow = Mat(snow);
            Child("Back", Box(), mBack); Child("Surface", Plane(420), mSurf); Child("Shafts", Shafts(30), mShaft); Child("Snow", Snow(520), mSnow); Push();
        }
        void OnDisable() { if (I == this) I = null; Kill(root); Kill(mBack); Kill(mSurf); Kill(mShaft); Kill(mSnow); Shader.SetGlobalVector(ON, Vector4.zero); }
        static Material Mat(Shader s) { return s == null ? null : new Material(s) { hideFlags = HideFlags.HideAndDontSave }; }
        static void Kill(Object o) { if (o == null) return; if (Application.isPlaying) Destroy(o); else DestroyImmediate(o); }
        void Child(string n, Mesh m, Material mat) { if (mat == null) { Kill(m); return; } var g = new GameObject(n) { hideFlags = HideFlags.HideAndDontSave }; g.transform.SetParent(root.transform, false); g.AddComponent<MeshFilter>().sharedMesh = m; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = UnityEngine.Rendering.LightProbeUsage.Off; r.reflectionProbeUsage = UnityEngine.Rendering.ReflectionProbeUsage.Off; if (n == "Surface") g.transform.position = new Vector3(0, level, 0); }

        void LateUpdate() { if (Application.isPlaying) clock += Time.deltaTime; if (!driven) mood = At(preview); if (root != null && root.activeSelf != under) root.SetActive(under); Push(); }
        public static Mood At(float k) { int i = Mathf.Clamp((int)k, 0, Mood.All.Length - 1), j = Mathf.Min(i + 1, Mood.All.Length - 1); return Mood.Lerp(Mood.All[i], Mood.All[j], k - i); }
        /// <summary>海草や魚に、そばを通る体を知らせる（i = 0〜3）</summary>
        public void Swim(int i, Vector3 p, float r) { swim[i] = new Vector4(p.x, p.y, p.z, r); }

        public void Push()
        {
            var m = mood; var s = SunDir; Shader.SetGlobalTexture(CT, SeaTextures.Caustics); Shader.SetGlobalTexture(BT, SeaTextures.Brush);
            Shader.SetGlobalVector(ON, new Vector4(under ? 1 : 0, level, clock, 0)); Shader.SetGlobalVector(TOP, V(m.top, m.shaft)); Shader.SetGlobalVector(MID, V(m.mid, m.haze)); Shader.SetGlobalVector(LOW, V(m.low, m.clear)); Shader.SetGlobalVector(ABS, V(m.absorb, m.sunGlow)); Shader.SetGlobalVector(SUN, new Vector4(s.x, s.y, s.z, m.caustic)); Shader.SetGlobalVector(LIT, V(m.lit, 0)); Shader.SetGlobalVector(CAU, new Vector4(0.150f, 1, 0.75f, m.reach)); Shader.SetGlobalVectorArray(SW, swim);
            Look.rim = m.rim; Look.rim2 = m.rim2; Look.rimK = m.rimK; Look.rimK2 = m.rimK2; Look.glow = m.glow; Look.vignette = m.vignette; Look.saturation = m.saturation; foreach (var h in Hero.All) h.ambient = m.ambient;
        }
        static Vector4 V(Color c, float a) { return new Vector4(c.r, c.g, c.b, a); }

        // ---------- 形 ----------
        static Mesh Make(string n, Vector3[] v, int[] t) { var m = new Mesh { name = n, hideFlags = HideFlags.HideAndDontSave }; if (v.Length > 65000) m.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32; m.vertices = v; m.triangles = t; m.bounds = new Bounds(Vector3.zero, Vector3.one * 1e5f); return m; }
        static Mesh Box() { var v = new Vector3[8]; for (int i = 0; i < 8; i++) v[i] = new Vector3((i & 1) * 2 - 1, (i >> 1 & 1) * 2 - 1, (i >> 2 & 1) * 2 - 1); return Make("Back", v, new[] { 0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3 }); }
        static Mesh Plane(float r) { return Make("Surface", new[] { new Vector3(-r, 0, -r), new Vector3(r, 0, -r), new Vector3(-r, 0, r), new Vector3(r, 0, r) }, new[] { 0, 2, 1, 1, 2, 3 }); }
        static Mesh Shafts(int n)
        {
            const int S = 5; var v = new Vector3[n * (S + 1) * 2]; var uv = new Vector2[v.Length]; var k = new Vector3[v.Length]; var t = new int[n * S * 6]; int o = 0, q = 0; for (int i = 0; i < n; i++)
            {
                var p = new Vector3((Mathx.Hash(i, 1, 5) - 0.5f) * 72, 0, (Mathx.Hash(i, 2, 5) - 0.5f) * 72); float w = 0.5f + 2.6f * Mathf.Pow(Mathx.Hash(i, 3, 5), 2), L = 16 + 30 * Mathx.Hash(i, 4, 5), z = Mathx.Hash(i, 5, 5); int b = o; for (int j = 0; j <= S; j++) for (int e = -1; e <= 1; e += 2) { v[o] = p; uv[o] = new Vector2(e, (float)j / S); k[o++] = new Vector3(w, L, z); }
                for (int j = 0; j < S; j++) { int a = b + j * 2; t[q++] = a; t[q++] = a + 1; t[q++] = a + 2; t[q++] = a + 1; t[q++] = a + 3; t[q++] = a + 2; }
            }
            var m = Make("Shafts", v, t); m.uv = uv; m.SetUVs(1, k); return m;
        }
        static Mesh Snow(int n) { var v = new Vector3[n * 4]; var uv = new Vector2[n * 4]; var k = new Vector2[n * 4]; var t = new int[n * 6]; for (int i = 0; i < n; i++) { var p = new Vector3(Mathx.Hash(i, 11, 1), Mathx.Hash(i, 12, 1), Mathx.Hash(i, 13, 1)); for (int j = 0; j < 4; j++) { v[i * 4 + j] = p; uv[i * 4 + j] = new Vector2((j & 1) * 2 - 1, (j >> 1) * 2 - 1); k[i * 4 + j] = new Vector2(Mathx.Hash(i, 14, 1), Mathx.Hash(i, 15, 1)); } int a = i * 4, b = i * 6; t[b] = a; t[b + 1] = a + 1; t[b + 2] = a + 2; t[b + 3] = a + 1; t[b + 4] = a + 3; t[b + 5] = a + 2; } var m = Make("Snow", v, t); m.uv = uv; m.SetUVs(1, k); return m; }
    }
}
