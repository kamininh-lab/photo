using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>見える岩と砂を、見る人の近くから順に作る。遠くへ行った分は、かくして取っておく</summary>
    [ExecuteAlways]
    public sealed class RockField : MonoBehaviour
    {
        public Shader shader; [Tooltip("1 ますの大きさ（m）。小さいほど細かい")] public float cell = 0.8f; [Tooltip("ここまで見せる（m）")] public float view = 78; [Tooltip("1 コマに使ってよい時間（ミリ秒）")] public float budget = 4;
        sealed class Chunk { public MeshRenderer r; public Mesh m; public Vector3 c; }
        readonly Dictionary<Vector3Int, Chunk> made = new Dictionary<Vector3Int, Chunk>(); readonly List<Vector3Int> order = new List<Vector3Int>(); Material mat; GameObject root; int reach; World world; Vector3Int last = new Vector3Int(9999, 0, 0); int cursor, cursor2; float ready; IEnumerator<Mesh> job; Vector3Int jobAt;
        /// <summary>これから行く道。手があいたら、先の岩も作っておく</summary>
        public Route route; public float at; Vector3 eye;
        public World World { get { return world; } }
        public Material Material { get { return mat; } }
        /// <summary>まわり r m の中で、まだ作っていない数</summary>
        public int Missing(Vector3 p, float r) { int n = 0; float S = RockMesher.N * cell; foreach (var d in order) { if ((d.x * d.x + d.y * d.y + d.z * d.z) * S * S > r * r) break; if (!made.ContainsKey(Key(p) + d)) n++; } return n; }
        public int Made { get { return made.Count; } } const float AWAY = 210; readonly List<Vector3Int> gone = new List<Vector3Int>(); /** いま持っている岩の、点の数 */ public int Points { get { int n = 0; foreach (var c in made.Values) if (c != null) n += c.m.vertexCount; return n; } }

        void OnEnable() { root = new GameObject("Rocks (made at run time)") { hideFlags = HideFlags.HideAndDontSave }; if (shader != null) mat = new Material(shader) { hideFlags = HideFlags.HideAndDontSave }; float S = RockMesher.N * cell; reach = Mathf.CeilToInt(view / S); order.Clear(); for (int z = -reach; z <= reach; z++) for (int y = -3; y <= 3; y++) for (int x = -reach; x <= reach; x++) if (new Vector3(x, y, z).magnitude * S < view + S) order.Add(new Vector3Int(x, y, z)); order.Sort((a, b) => a.sqrMagnitude.CompareTo(b.sqrMagnitude)); }
        void OnDisable() { Clear(); Kill(root); Kill(mat); }
        public void Use(World w) { Clear(); world = w; }
        void Clear() { foreach (var c in made.Values) if (c != null) { Kill(c.m); if (c.r != null) Kill(c.r.gameObject); } made.Clear(); last = new Vector3Int(9999, 0, 0); job = null; cursor2 = 0; ready = 0; }
        static void Kill(Object o) { if (o == null) return; if (Application.isPlaying) Destroy(o); else DestroyImmediate(o); }
        Vector3Int Key(Vector3 p) { float S = RockMesher.N * cell; return new Vector3Int(Mathx.Floor(p.x / S), Mathx.Floor(p.y / S), Mathx.Floor(p.z / S)); }

        /// <summary>見る人の場所 p のまわりを、決まった時間だけ作りすすめる。ms に大きな数を渡すと、全部作り終える</summary>
        public void Work(Vector3 p, float ms)
        {
            if (world == null || mat == null) return; eye = p; var k = Key(p); if (k != last) { last = k; cursor = 0; float V = view + 16; gone.Clear(); foreach (var h in made) { var c = h.Value; if (c == null) continue; float far = (c.c - p).sqrMagnitude; bool on = far < V * V; if (c.r.enabled != on) c.r.enabled = on; if (far > AWAY * AWAY) gone.Add(h.Key); } foreach (var h in gone) { var c = made[h]; Kill(c.m); Kill(c.r.gameObject); made.Remove(h); } }
            float S = RockMesher.N * cell; var w = System.Diagnostics.Stopwatch.StartNew();
            while (w.Elapsed.TotalMilliseconds < ms)
            {
                if (job != null) { Mesh m = null; bool more = job.MoveNext(); if (more && (m = job.Current) == null) continue; made[jobAt] = m == null ? null : Show(jobAt, S, m); job = null; continue; }
                if (cursor < order.Count) { Next(k + order[cursor++], S); continue; }
                if (route == null || ms > 1000) return;      // まわりは全部できた。ここから先は、道の先の分
                const float EACH = 11, WIDE = 44; if (ready < at + 30) { ready = at + 30; cursor2 = 0; } float s = ready; if (s > route.length + 30) return; var e = order[cursor2++]; if ((e.x * e.x + e.y * e.y + e.z * e.z) * S * S > WIDE * WIDE || cursor2 >= order.Count) { cursor2 = 0; ready += EACH; continue; } Next(Key(route.At(s)) + e, S);
            }
        }
        void Next(Vector3Int q, float S) { if (made.ContainsKey(q)) return; var o = new Vector3(q.x, q.y, q.z) * S; if (o.y > 1) { made[q] = null; return; } jobAt = q; job = RockMesher.Build(world, o, cell); }
        Chunk Show(Vector3Int q, float S, Mesh m) { var o = new Vector3(q.x, q.y, q.z) * S; var g = new GameObject("Rock " + q) { hideFlags = HideFlags.HideAndDontSave }; g.transform.SetParent(root.transform, false); g.AddComponent<MeshFilter>().sharedMesh = m; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = UnityEngine.Rendering.LightProbeUsage.Off; r.reflectionProbeUsage = UnityEngine.Rendering.ReflectionProbeUsage.Off; var mid = o + Vector3.one * S * 0.5f; r.enabled = (mid - eye).sqrMagnitude < (view + 16) * (view + 16); return new Chunk { m = m, r = r, c = mid }; }
    }
}
