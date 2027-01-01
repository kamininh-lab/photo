using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>アマモの草原。12 m 四方の区画ごとに、砂の上へ葉をはやす。どこに どれだけ生えるかは density（0〜1）で決める</summary>
    [ExecuteAlways]
    public sealed class GrassField : MonoBehaviour
    {
        public Shader shader; public float view = 46; [Tooltip("1 平方 m あたりの葉の数")] public float perMeter = 13; const float S = 12, FAR = 0.38f, NEAR = 17, FRONT = 13.5f; const int SEG = 3;
        public System.Func<float, float, float> density; World world; Material mat, front; GameObject root; readonly Dictionary<Vector2Int, MeshRenderer> made = new Dictionary<Vector2Int, MeshRenderer>(); static readonly List<Vector3> P = new List<Vector3>(); static readonly List<Vector4> U = new List<Vector4>(); static readonly List<Vector2> V = new List<Vector2>(); static readonly List<Color32> K = new List<Color32>(); static readonly List<int> T = new List<int>(), T2 = new List<int>(); Material[] both, one, close;

        void OnEnable() { root = new GameObject("Grass (made at run time)") { hideFlags = HideFlags.HideAndDontSave }; if (shader != null) { mat = new Material(shader) { hideFlags = HideFlags.HideAndDontSave }; mat.SetShaderPassEnabled("RyuguOcc", false); front = new Material(shader) { hideFlags = HideFlags.HideAndDontSave }; both = new[] { mat, mat }; one = new[] { mat }; close = new[] { front, front }; } }
        void OnDisable() { Clear(); Kill(root); Kill(mat); Kill(front); }
        static void Kill(Object o) { if (o == null) return; if (Application.isPlaying) Destroy(o); else DestroyImmediate(o); }
        void Clear() { foreach (var r in made.Values) if (r != null) { Kill(r.GetComponent<MeshFilter>().sharedMesh); Kill(r.gameObject); } made.Clear(); }
        public void Use(World w, System.Func<float, float, float> d) { Clear(); world = w; density = d; }

        /// <summary>見る人のまわりの区画を作り、遠い区画をかくす。1 回に作るのは max 区画まで</summary>
        public void Work(Vector3 p, int max)
        {
            if (world == null || density == null || mat == null) return; int cx = Mathx.Floor(p.x / S), cz = Mathx.Floor(p.z / S), R = Mathf.CeilToInt(view / S); foreach (var e in made) if (e.Value != null) { float d = new Vector2((e.Key.x + 0.5f) * S - p.x, (e.Key.y + 0.5f) * S - p.z).magnitude; bool on = d < view + S * 0.7f; if (e.Value.enabled != on) e.Value.enabled = on; if (on) Dress(e.Value, d < FRONT ? close : d < NEAR ? both : one); }
            for (int r = 0; r <= R; r++) for (int z = -r; z <= r; z++) for (int x = -r; x <= r; x++) { if (Mathf.Max(Mathf.Abs(x), Mathf.Abs(z)) != r) continue; var k = new Vector2Int(cx + x, cz + z); if (made.ContainsKey(k)) continue; if (new Vector2((k.x + 0.5f) * S - p.x, (k.y + 0.5f) * S - p.z).magnitude > view + S * 0.5f) continue; if (max-- <= 0) return; made[k] = Build(k); }
        }
        /// <summary>近くは全部、遠くは一部の葉だけ（遠い葉は、塗り方の側で太くする）。すぐそばの区画だけ、人の線をかくす段も使う</summary>
        static void Dress(MeshRenderer r, Material[] m) { r.GetSharedMaterials(tmp); if (tmp.Count != m.Length || tmp[0] != m[0]) r.sharedMaterials = m; }
        static readonly List<Material> tmp = new List<Material>();
        MeshRenderer Build(Vector2Int k)
        {
            P.Clear(); U.Clear(); V.Clear(); K.Clear(); T.Clear(); T2.Clear(); int n = Mathf.RoundToInt(S * S * perMeter); float lo = 1e9f, hi = -1e9f; for (int i = 0; i < n; i++)
            {
                float a = Mathx.Hash(k.x * 911 + i, k.y, 1), b = Mathx.Hash(k.x * 911 + i, k.y, 2), x = (k.x + a) * S, z = (k.y + b) * S, d = density(x, z); if (d < 0.02f || Mathx.Hash(k.x * 911 + i, k.y, 3) > d) continue; float y = world.ground(x, z); if (world.Dist(new Vector3(x, y + 0.5f, z)) < 0.25f) continue; y -= 0.06f;
                float h = Mathf.Lerp(0.55f, 1.75f, Mathx.Hash(k.x * 911 + i, k.y, 4)) * (0.55f + 0.45f * d), w = 0.030f + 0.022f * Mathx.Hash(k.x * 911 + i, k.y, 5), t = Mathx.Hash(k.x * 911 + i, k.y, 6) * Mathf.PI; var side = new Vector3(Mathf.Cos(t) * w, 0, Mathf.Sin(t) * w); var c = new Color32((byte)(Mathx.Hash(k.x * 911 + i, k.y, 7) * 255), (byte)((Mathx.Noise(x * 0.11f, 0, z * 0.11f) * 0.5f + 0.5f) * 255), 0, 255); int o = P.Count; lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y + h);
                for (int s = 0; s <= SEG; s++) for (int e = -1; e <= 1; e += 2) { if (s == SEG && e > 0) break; P.Add(new Vector3(x, y, z)); U.Add(new Vector4(side.x, 0, side.z, h)); V.Add(new Vector2(s == SEG ? 0 : e, (float)s / SEG)); K.Add(c); }
                var L = i < n * FAR ? T : T2; for (int s = 0; s < SEG; s++) { int q = o + s * 2; L.Add(q); L.Add(q + 1); L.Add(q + 2); if (s < SEG - 1) { L.Add(q + 1); L.Add(q + 3); L.Add(q + 2); } }
            }
            if (P.Count == 0) return null; var m = new Mesh { name = "Grass", hideFlags = HideFlags.DontSave }; if (P.Count > 65000) m.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32; m.SetVertices(P); m.SetTangents(U); m.SetUVs(0, V); m.SetColors(K); m.subMeshCount = 2; m.SetTriangles(T, 0, false); m.SetTriangles(T2, 1, false); var bb = new Bounds(); bb.SetMinMax(new Vector3(k.x * S - 1.5f, lo - 0.2f, k.y * S - 1.5f), new Vector3((k.x + 1) * S + 1.5f, hi + 0.3f, (k.y + 1) * S + 1.5f)); m.bounds = bb; m.UploadMeshData(true);
            var g = new GameObject("Grass " + k) { hideFlags = HideFlags.HideAndDontSave }; g.transform.SetParent(root.transform, false); g.AddComponent<MeshFilter>().sharedMesh = m; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterials = both; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = UnityEngine.Rendering.LightProbeUsage.Off; r.reflectionProbeUsage = UnityEngine.Rendering.ReflectionProbeUsage.Off; return r;
        }
    }
}
