using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>海の中の 1 本の道。点をなめらかにつなぎ、「はじめから何 m の所」で場所・向き・広さを答える</summary>
    public sealed class Route
    {
        public struct Node { public Vector3 p; public float r; public int scene; public Node(float x, float y, float z, float r, int scene) { p = new Vector3(x, y, z); this.r = r; this.scene = scene; } }
        public readonly Node[] nodes; readonly Vector3[] pos; readonly float[] rad, at; public readonly float length; const int PER = 12; readonly float[] nodeAt;

        public Route(params Node[] n)
        {
            nodes = n; int m = (n.Length - 1) * PER; pos = new Vector3[m + 1]; rad = new float[m + 1]; at = new float[m + 1]; nodeAt = new float[n.Length];
            for (int i = 0; i <= m; i++) { int k = Mathf.Min(i / PER, n.Length - 2); float f = (float)i / PER - k; pos[i] = Mathx.Spline(n[Mathf.Max(k - 1, 0)].p, n[k].p, n[k + 1].p, n[Mathf.Min(k + 2, n.Length - 1)].p, f); rad[i] = Mathf.Lerp(n[k].r, n[k + 1].r, f * f * (3 - 2 * f)); at[i] = i == 0 ? 0 : at[i - 1] + (pos[i] - pos[i - 1]).magnitude; if (i % PER == 0) nodeAt[i / PER] = at[i]; } length = at[m];
        }
        int Seg(float s) { int lo = 0, hi = at.Length - 1; while (hi - lo > 1) { int m = (lo + hi) >> 1; if (at[m] <= s) lo = m; else hi = m; } return lo; }
        public Vector3 At(float s) { s = Mathf.Clamp(s, 0, length); int i = Seg(s); return Vector3.Lerp(pos[i], pos[i + 1], (s - at[i]) / Mathf.Max(1e-5f, at[i + 1] - at[i])); }
        public float Radius(float s) { s = Mathf.Clamp(s, 0, length); int i = Seg(s); return Mathf.Lerp(rad[i], rad[i + 1], (s - at[i]) / Mathf.Max(1e-5f, at[i + 1] - at[i])); }
        public Vector3 Dir(float s) { var d = At(s + 1.5f) - At(s - 1.5f); return d.sqrMagnitude > 1e-6f ? d.normalized : Vector3.forward; }
        /// <summary>何番目の点が、はじめから何 m の所か</summary>
        public float NodeAt(int i) { return nodeAt[i]; }
        /// <summary>場所 p にいちばん近い所（m）。hint の近くだけをさがす（hint が負なら全部）</summary>
        public float Nearest(Vector3 p, float hint = -1, float span = 30) { int a = 0, b = pos.Length - 1; if (hint >= 0) { a = Seg(Mathf.Clamp(hint - span, 0, length)); b = Mathf.Min(Seg(Mathf.Clamp(hint + span, 0, length)) + 1, pos.Length - 1); } float best = 1e9f, s = 0; for (int i = a; i < b; i++) { var d = pos[i + 1] - pos[i]; float t = Mathf.Clamp01(Vector3.Dot(p - pos[i], d) / Mathf.Max(1e-6f, d.sqrMagnitude)), q = (pos[i] + d * t - p).sqrMagnitude; if (q < best) { best = q; s = at[i] + (at[i + 1] - at[i]) * t; } } return s; }
        public int Scene(float s) { for (int i = nodes.Length - 1; i >= 0; i--) if (nodeAt[i] <= s + 0.01f) return nodes[i].scene; return nodes[0].scene; }
        /// <summary>場面 k の、はじまりと終わり（m）</summary>
        public Vector2 Span(int k) { float a = -1, b = length; for (int i = 0; i < nodes.Length; i++) { if (a < 0 && nodes[i].scene == k) a = nodeAt[i]; else if (a >= 0 && nodes[i].scene != k) { b = nodeAt[i]; break; } } return new Vector2(Mathf.Max(a, 0), b); }
        public IEnumerable<KeyValuePair<Vector3, float>> Points(float step) { for (float s = 0; s <= length; s += step) yield return new KeyValuePair<Vector3, float>(At(s), Radius(s)); }
    }
}
