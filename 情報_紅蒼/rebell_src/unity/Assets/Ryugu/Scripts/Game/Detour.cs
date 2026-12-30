using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>まっすぐ行けないときの、まわり道。1 m の升目をしらべて、a から b のそばまでの点をならべる（行けなければ null）。岩のきわ（1.5 m より近い所）は遠まわりと同じに数えて、なるべくまん中を通る</summary>
    public static class Detour
    {
        public static List<Vector3> Find(World w, Vector3 a, Vector3 b)
        {
            const int MAX = 7000; var from = new Dictionary<Vector3Int, Vector3Int>(); var cost = new Dictionary<Vector3Int, float>(); var done = new HashSet<Vector3Int>(); var heap = new List<KeyValuePair<float, Vector3Int>>(); Vector3 P(Vector3Int k) { return a + new Vector3(k.x, k.y, k.z); }
            void Add(float f, Vector3Int k) { heap.Add(new KeyValuePair<float, Vector3Int>(f, k)); int i = heap.Count - 1; while (i > 0) { int u = (i - 1) / 2; if (heap[u].Key <= heap[i].Key) break; var t = heap[u]; heap[u] = heap[i]; heap[i] = t; i = u; } }
            Vector3Int Take() { var r = heap[0].Value; int n = heap.Count - 1; heap[0] = heap[n]; heap.RemoveAt(n); for (int i = 0; ;) { int l = i * 2 + 1, m = i; if (l < n && heap[l].Key < heap[m].Key) m = l; if (l + 1 < n && heap[l + 1].Key < heap[m].Key) m = l + 1; if (m == i) break; var t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } return r; }
            var s = Vector3Int.zero; cost[s] = 0; Add((b - a).magnitude, s); var end = s; bool ok = false; while (heap.Count > 0 && done.Count < MAX)
            {
                var k = Take(); if (!done.Add(k)) continue; var q = P(k); if ((q - b).magnitude < 1.75f) { end = k; ok = true; break; }
                for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { if (x == 0 && y == 0 && z == 0) continue; var n = k + new Vector3Int(x, y, z); if (done.Contains(n)) continue; var r = P(n); float free = w.Dist(r); if (r.y > -0.4f || free < 0.55f) continue; float f = cost[k] + Mathf.Sqrt(x * x + y * y + z * z) * (1 + 1.6f * Mathf.Clamp01((1.5f - free) / 0.95f)); if (cost.TryGetValue(n, out float old) && old <= f) continue; cost[n] = f; from[n] = k; Add(f + (r - b).magnitude * 1.15f, n); }
            }
            if (!ok) return null; var way = new List<Vector3> { b }; for (var k = end; k != s; k = from[k]) { var q = P(k); var still = Vector3.zero; w.Push(ref q, 1.25f, ref still); way.Add(q); } way.Reverse(); return way;
        }
    }
}
