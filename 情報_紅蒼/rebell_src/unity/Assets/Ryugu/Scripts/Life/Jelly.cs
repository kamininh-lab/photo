using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>大潮の後半、藍色の谷にうかぶ、光るくらげの群れ。全部を 1 枚の面にまとめ、動きは塗り方（Jelly.shader）がつける</summary>
    public static class Jelly
    {
        static Mesh kept; static float keptFrom = -1; const int U = 16, V = 7, LEGS = 9, LEG = 7, ARMS = 4;
        static float H(int i, int k) { return Mathx.Hash(i, k, 77); }

        /// <summary>道の a m から b m まで、輪の通り道をさけて、両わきと頭の上に</summary>
        public static Transform Swarm(Level L, float a, float b, int count, Transform parent, Shader shader, out Material mat)
        {
            var r = L.route; var at = new List<Vector4>(); var dir = new List<Vector3>(); for (int i = 0; i < count; i++)
            {
                float s = Mathf.Lerp(a, b, (i + 0.8f * H(i, 1)) / count), e = (i & 1) == 0 ? 1 : -1; bool big = i % 9 == 4; var d = r.Dir(s); var x = Vector3.Cross(Vector3.up, d).normalized; float size = big ? 2.0f + 1.0f * H(i, 2) : 0.34f + 0.85f * H(i, 2) * H(i, 3);
                var p = r.At(s) + (big ? x * (e * (2.0f + 3 * H(i, 4))) + Vector3.up * (8.0f + 3 * H(i, 5)) : x * (e * (5.0f + 3.4f * H(i, 4))) + Vector3.up * (-2.0f + 8.5f * H(i, 5))); if (L.world.Dist(p) < size * 0.9f + 0.2f) { p -= x * (e * 1.2f); if (L.world.Dist(p) < size * 0.8f || Mathf.Abs(Vector3.Dot(p - r.At(s), x)) < 4 && !big) continue; } at.Add(new Vector4(p.x, p.y, p.z, size)); dir.Add(d);
            }
            mat = new Material(shader) { hideFlags = HideFlags.HideAndDontSave }; if (kept == null || keptFrom != a) { if (kept != null) Prop.Kill(kept); kept = Make(at, dir); keptFrom = a; } var m = kept; m.bounds = new Bounds(r.At((a + b) / 2), Vector3.one * (b - a + 60)); return Prop.Make("Jellyfish", m, mat, parent, Vector3.zero, Quaternion.identity);
        }

        static Mesh Make(List<Vector4> at, List<Vector3> dir)
        {
            var p = new List<Vector3>(); var q = new List<Vector4>(); var k = new List<Vector4>(); var d = new List<Vector3>(); var t = new List<int>(); for (int n = 0; n < at.Count; n++)
            {
                var o = (Vector3)at[n]; var w = new Vector4(at[n].w, H(n, 11), H(n, 12) < 0.42f ? 0.75f + 0.25f * H(n, 13) : 0.25f * H(n, 13), 1.7f + 1.5f * H(n, 14)); void P(float a, float v, float kind, float e) { p.Add(o); q.Add(new Vector4(a, v, kind, e)); k.Add(w); d.Add(-dir[n]); }
                void Quads(int s, int across, int down) { for (int j = 0; j < down; j++) for (int i = 0; i < across; i++) { int a = s + i + j * (across + 1), b = a + across + 1; t.Add(a); t.Add(a + 1); t.Add(b); t.Add(a + 1); t.Add(b + 1); t.Add(b); } }
                int at0 = p.Count; for (int j = 0; j <= V; j++) for (int i = 0; i <= U; i++) P(i / (float)U, j / (float)V, 0, 0); Quads(at0, U, V);
                for (int g = 0; g < LEGS + ARMS; g++) { bool leg = g < LEGS; float a = leg ? (g + 0.5f * H(n * 31 + g, 15)) / LEGS : (g - LEGS + 0.4f * H(n, 16)) / ARMS; at0 = p.Count; for (int j = 0; j <= LEG; j++) for (int e = -1; e <= 1; e += 2) P(a, j / (float)LEG, leg ? 1 : 2, e); Quads(at0, 1, LEG); }
            }
            var m = new Mesh { name = "Jellyfish", hideFlags = HideFlags.HideAndDontSave, indexFormat = p.Count > 65000 ? UnityEngine.Rendering.IndexFormat.UInt32 : UnityEngine.Rendering.IndexFormat.UInt16 }; m.SetVertices(p); m.SetUVs(0, q); m.SetUVs(1, k); m.SetUVs(2, d); m.SetTriangles(t, 0, false); return m;
        }
    }
}
