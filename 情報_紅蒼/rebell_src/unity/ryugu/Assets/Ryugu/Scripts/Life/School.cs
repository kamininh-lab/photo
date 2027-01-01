using UnityEngine;

namespace Ryugu
{
    /// <summary>魚の群れ 1 つ。輪になって回るか、道（points）にそって流れる。何匹いても、描くのは 1 回</summary>
    [ExecuteAlways]
    public sealed class School : MonoBehaviour
    {
        public Shader shader; public int count = 200, seed = 1; public float size = 0.22f, speed = 1.6f, radius = 5, height = 1.6f, loose = 1, wiggle = 13; public Color back = new Color(0.20f, 0.42f, 0.60f), side = new Color(0.86f, 0.94f, 0.98f), belly = new Color(1, 0.98f, 0.92f), band = new Color(0.98f, 0.84f, 0.36f); public Vector4 bandPlace = new Vector4(0.02f, 0.07f, 0, 0); [Tooltip("道にそって流れるときの点（世界の場所。w = 広さ）")] public Vector4[] points;
        /// <summary>こわい物（w &gt; 0 で逃げる、w &lt; 0 で寄ってくる）</summary>
        [System.NonSerialized] public Vector4 fear; [System.NonSerialized] public float clock;
        Material mat; Mesh mesh; GameObject body; readonly Vector4[] path = new Vector4[24]; float length = 1;
        static readonly int PATH = Shader.PropertyToID("_Path"), SCH = Shader.PropertyToID("_Sch"), CEN = Shader.PropertyToID("_Cen"), FEAR = Shader.PropertyToID("_Fear"), SPD = Shader.PropertyToID("_Spd");

        void OnEnable()
        {
            if (shader == null) return; mat = new Material(shader) { hideFlags = HideFlags.HideAndDontSave }; mat.SetColor("_Back", back); mat.SetColor("_Side", side); mat.SetColor("_Belly", belly); mat.SetColor("_Band", band); mat.SetVector("_BandK", bandPlace); mesh = Make(count, seed);
            body = new GameObject("Fish") { hideFlags = HideFlags.HideAndDontSave }; body.transform.SetParent(transform, false); body.transform.SetPositionAndRotation(Vector3.zero, Quaternion.identity); body.AddComponent<MeshFilter>().sharedMesh = mesh; var r = body.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; Route(); Push();
        }
        void OnDisable() { Kill(body); Kill(mat); Kill(mesh); }
        static void Kill(Object o) { if (o == null) return; if (Application.isPlaying) Destroy(o); else DestroyImmediate(o); }
        void LateUpdate() { if (Application.isPlaying) clock += Time.deltaTime; Push(); }
        public void Show(bool on) { if (body != null && body.activeSelf != on) body.SetActive(on); }
        /// <summary>道の点を、同じ間の 22 個にならべ直す</summary>
        public void Route()
        {
            if (points == null || points.Length < 2) return; int n = points.Length; Vector4 At(float t) { int i = Mathf.Clamp((int)t, 0, n - 2); float f = t - i; Vector4 a = points[Mathf.Max(i - 1, 0)], b = points[i], c = points[i + 1], d = points[Mathf.Min(i + 2, n - 1)]; var p = Mathx.Spline(a, b, c, d, f); return new Vector4(p.x, p.y, p.z, Mathf.Lerp(b.w, c.w, f)); }
            const int M = 160; var acc = new float[M + 1]; Vector3 q = At(0); for (int i = 1; i <= M; i++) { Vector3 p = At((n - 1) * (float)i / M); acc[i] = acc[i - 1] + (p - q).magnitude; q = p; } length = acc[M]; int k = 0; for (int i = 0; i < 22; i++) { float want = length * i / 21; while (k < M - 1 && acc[k + 1] < want) k++; float f = Mathf.InverseLerp(acc[k], acc[k + 1], want); path[i + 1] = At((n - 1) * (k + f) / M); } path[0] = 2 * path[1] - path[2]; path[23] = 2 * path[22] - path[21];
        }
        void Push()
        {
            if (mat == null) return; bool line = points != null && points.Length > 1; mat.SetVectorArray(PATH, path); mat.SetVector(SCH, new Vector4(line ? 1 : 0, speed, size, clock)); var p = transform.position; mat.SetVector(CEN, new Vector4(p.x, p.y, p.z, radius)); mat.SetVector(FEAR, fear); mat.SetVector(SPD, new Vector4(height, length, loose, wiggle));
            var b = new Bounds(p, new Vector3(radius * 3, height * 4 + 2, radius * 3)); if (line) { b = new Bounds(path[1], Vector3.one * path[1].w * 3); for (int i = 2; i < 23; i++) b.Encapsulate(new Bounds(path[i], Vector3.one * (path[i].w * 3 + 1))); } mesh.bounds = b;
        }
        // 1 匹：横から見て葉の形の体（表うら 2 面）と、尾びれ・背びれ
        static Mesh Make(int n, int seed)
        {
            var o = new[] { new Vector3(0, 0, 0.50f), new Vector3(0, 0.085f, 0.28f), new Vector3(0, 0.105f, 0.05f), new Vector3(0, 0.055f, -0.22f), new Vector3(0, 0.018f, -0.36f), new Vector3(0, 0.12f, -0.52f), new Vector3(0, 0, -0.44f), new Vector3(0, -0.12f, -0.52f), new Vector3(0, -0.018f, -0.36f), new Vector3(0, -0.055f, -0.22f), new Vector3(0, -0.105f, 0.05f), new Vector3(0, -0.080f, 0.28f), new Vector3(0.050f, 0, 0.14f), new Vector3(-0.050f, 0, 0.14f), new Vector3(0, 0.16f, -0.04f) };
            var f = new[] { 0, 1, 12, 1, 2, 12, 2, 3, 12, 3, 4, 12, 4, 8, 12, 8, 9, 12, 9, 10, 12, 10, 11, 12, 11, 0, 12, 0, 13, 1, 1, 13, 2, 2, 13, 3, 3, 13, 4, 4, 13, 8, 8, 13, 9, 9, 13, 10, 10, 13, 11, 11, 13, 0, 4, 5, 6, 4, 6, 8, 6, 7, 8, 2, 14, 3 };
            var v = new Vector3[n * o.Length]; var r = new Vector4[v.Length]; var t = new int[n * f.Length]; for (int i = 0; i < n; i++) { var q = new Vector4(Mathx.Hash(i, seed, 21), Mathx.Hash(i, seed, 22), Mathx.Hash(i, seed, 23), Mathx.Hash(i, seed, 24)); for (int j = 0; j < o.Length; j++) { v[i * o.Length + j] = o[j]; r[i * o.Length + j] = q; } for (int j = 0; j < f.Length; j++) t[i * f.Length + j] = i * o.Length + f[j]; }
            var m = new Mesh { name = "Fish", hideFlags = HideFlags.HideAndDontSave }; if (v.Length > 65000) m.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32; m.vertices = v; m.tangents = r; m.triangles = t; return m;
        }
    }
}
