using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>潮の流れ。道のような管を何本か持ち、「この場所の水は、どちらへ、どれだけ速く動いているか」に答える</summary>
    public sealed class Flow
    {
        /// <summary>管 1 本。period &gt; 0 なら、息をするように強弱がつく（open = 流れている割合）</summary>
        public sealed class Tube { public Vector3[] p; public float r, speed, period, open, k = 1; public Vector3 lo, hi; }
        public readonly List<Tube> tubes = new List<Tube>();

        public int Add(Vector3[] p, float r, float speed, float period = 0, float open = 1)
        {
            Vector3 lo = p[0], hi = p[0], m = Vector3.one * r; foreach (var q in p) { lo = Vector3.Min(lo, q); hi = Vector3.Max(hi, q); } tubes.Add(new Tube { p = p, r = r, speed = speed, period = period, open = open, lo = lo - m, hi = hi + m }); return tubes.Count - 1;
        }
        /// <summary>止める（0）・流す（1）</summary>
        public void Strength(int i, float k) { tubes[i].k = k; }
        /// <summary>いまの強さ（0〜1）。流れの線を描くのにも使う</summary>
        public static float Pulse(Tube t, float time) { if (t.period <= 0) return t.k; float x = Mathf.Repeat(time, t.period) / t.period, e = 0.12f; return t.k * Mathf.Min(Mathx.Step(0, e, x), Mathx.Step(t.open + e, t.open, x)); }

        public Vector3 At(Vector3 p, float time)
        {
            var best = Vector3.zero; float most = 0; for (int n = 0; n < tubes.Count; n++)
            {
                var t = tubes[n]; if (t.k <= 0 || p.x < t.lo.x || p.y < t.lo.y || p.z < t.lo.z || p.x > t.hi.x || p.y > t.hi.y || p.z > t.hi.z) continue; float d2 = t.r * t.r; Vector3 dir = Vector3.zero;
                for (int i = 0; i + 1 < t.p.Length; i++) { Vector3 a = t.p[i], e = t.p[i + 1] - a; float l = e.sqrMagnitude, s = Vector3.Dot(p - a, e) / Mathf.Max(l, 1e-6f); if (s < 0 && i == 0 || s > 1 && i + 2 == t.p.Length) continue; s = Mathf.Clamp01(s); float q = (a + e * s - p).sqrMagnitude; if (q < d2) { d2 = q; dir = e / Mathf.Sqrt(l); } }
                if (dir == Vector3.zero) continue; float x = Mathf.Sqrt(d2) / t.r, v = t.speed * Pulse(t, time) * (1 - x * x * x); if (v > most) { most = v; best = dir * v; }
            }
            return best;
        }
    }
}
