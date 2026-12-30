using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 海の底の形。「ここは水か岩か」を距離で答える式を 1 つだけ持ち、見える岩（面）も、体が当たる壁も、同じ式から作る。
    /// 正の数 = 水の中（いちばん近い岩までの、およその m）、負の数 = 岩の中。道（Route）の通り道は、いつも必ずあける。
    /// </summary>
    public sealed class World
    {
        public enum Kind { Rock, Carve, Pillar, Slab, Hull, Hatch }
        public struct Prim { public Kind kind; public Vector3 a, b; public float r0, r1, k; public Vector3 lo, hi; public Quaternion q; }

        public readonly List<Prim> prims = new List<Prim>(); readonly Dictionary<long, List<int>> grid = new Dictionary<long, List<int>>(); const float CELL = 8, MARGIN = 3.2f;
        public System.Func<float, float, float> ground = (x, z) => -8; public float rough = 1;

        // ---------- 形を足す ----------
        /// <summary>たてのじくで回す向き（Unity の外でも計算できるように、自分で作る）</summary>
        static Quaternion Turn(float deg) { float a = deg * Mathf.Deg2Rad * 0.5f; return new Quaternion(0, Mathf.Sin(a), 0, Mathf.Cos(a)); }
        /// <summary>岩のかたまり（だ円の玉）。r = 横・縦・奥の半径</summary>
        public void Rock(Vector3 c, Vector3 r, float yaw = 0, float round = 1.6f) { Add(new Prim { kind = Kind.Rock, a = c, b = r, k = round, q = Turn(-yaw), lo = c - Vector3.one * Mathf.Max(r.x, r.y, r.z), hi = c + Vector3.one * Mathf.Max(r.x, r.y, r.z) }); }
        /// <summary>板のような岩・はり（箱。かどは丸い）</summary>
        public void Slab(Vector3 c, Vector3 half, Quaternion q, float round = 0.8f) { float m = half.magnitude; Add(new Prim { kind = Kind.Slab, a = c, b = half, k = round, q = new Quaternion(-q.x, -q.y, -q.z, q.w), lo = c - Vector3.one * m, hi = c + Vector3.one * m }); }
        /// <summary>柱・はしら岩（a から b へ、太さ r0 → r1）</summary>
        public void Pillar(Vector3 a, Vector3 b, float r0, float r1, float round = 1.2f) { float m = Mathf.Max(r0, r1); Add(new Prim { kind = Kind.Pillar, a = a, b = b, r0 = r0, r1 = r1, k = round, lo = Vector3.Min(a, b) - Vector3.one * m, hi = Vector3.Max(a, b) + Vector3.one * m }); }
        /// <summary>通り道をあける（a から b へ、広さ r0 → r1）。あとから足した岩より、いつも強い</summary>
        public void Carve(Vector3 a, Vector3 b, float r0, float r1, float round = 1.2f) { float m = Mathf.Max(r0, r1); Add(new Prim { kind = Kind.Carve, a = a, b = b, r0 = r0, r1 = r1, k = round, lo = Vector3.Min(a, b) - Vector3.one * m, hi = Vector3.Max(a, b) + Vector3.one * m }); }

        /// <summary>中が空の、だ円のから（厚さ t。見える面は別に作る）。道の「あける」では穴があかない</summary>
        public void Hull(Vector3 c, Vector3 r, float yaw, float t) { float m = Mathf.Max(r.x, r.y, r.z) + t; Add(new Prim { kind = Kind.Hull, a = c, b = r, k = t, q = Turn(-yaw), lo = c - Vector3.one * m, hi = c + Vector3.one * m }); }
        /// <summary>から（Hull）にあける穴。返す番号で、あとから開け閉めできる</summary>
        public int Hatch(Vector3 a, Vector3 b, float r, bool open) { Add(new Prim { kind = Kind.Hatch, a = a, b = b, r0 = r, r1 = r, k = open ? 1 : 0, lo = Vector3.Min(a, b) - Vector3.one * r, hi = Vector3.Max(a, b) + Vector3.one * r }); return prims.Count - 1; }
        public void Open(int hatch, bool on) { var p = prims[hatch]; p.k = on ? 1 : 0; prims[hatch] = p; }

        void Add(Prim p) { lastKey = long.MinValue; int i = prims.Count; prims.Add(p); Vector3 lo = p.lo - Vector3.one * MARGIN, hi = p.hi + Vector3.one * MARGIN; for (int x = C(lo.x); x <= C(hi.x); x++) for (int y = C(lo.y); y <= C(hi.y); y++) for (int z = C(lo.z); z <= C(hi.z); z++) { long k = Key(x, y, z); if (!grid.TryGetValue(k, out var L)) grid[k] = L = new List<int>(4); L.Add(i); } }
        static int C(float v) { return Mathx.Floor(v / CELL); }
        static long Key(int x, int y, int z) { return ((long)(x + 2048) << 24) | ((long)(y + 2048) << 12) | (long)(z + 2048); }

        // ---------- 答える ----------
        static float Capsule(Vector3 p, in Prim c) { Vector3 d = c.b - c.a, v = p - c.a; float t = Mathf.Clamp01(Vector3.Dot(v, d) / Mathf.Max(1e-5f, d.sqrMagnitude)); return (v - d * t).magnitude - (c.r0 + (c.r1 - c.r0) * t); }
        static float Ellipsoid(Vector3 p, in Prim c) { var q = c.q * (p - c.a); float x = q.x / c.b.x, y = q.y / c.b.y, z = q.z / c.b.z, k0 = Mathf.Sqrt(x * x + y * y + z * z); x /= c.b.x; y /= c.b.y; z /= c.b.z; float k1 = Mathf.Sqrt(x * x + y * y + z * z); return k1 < 1e-5f ? -Mathf.Min(c.b.x, c.b.y, c.b.z) : k0 * (k0 - 1) / k1; }
        static float Box(Vector3 p, in Prim c) { var q = c.q * (p - c.a); float r = Mathf.Min(c.k * 0.5f, Mathf.Min(c.b.x, c.b.y, c.b.z)), x = Mathf.Abs(q.x) - c.b.x + r, y = Mathf.Abs(q.y) - c.b.y + r, z = Mathf.Abs(q.z) - c.b.z + r, X = Mathf.Max(x, 0), Y = Mathf.Max(y, 0), Z = Mathf.Max(z, 0); return Mathf.Sqrt(X * X + Y * Y + Z * Z) + Mathf.Min(Mathf.Max(x, y, z), 0) - r; }

        /// <summary>いちばん近い岩までの距離（およそ。負 = 岩の中）</summary>
        public float Dist(Vector3 p) { return Dist(p, ground(p.x, p.z), true); }
        /// <param name="g">そこの砂地の高さ（同じ柱の点を続けて調べるときは、1 回だけ計算して使いまわす）</param>
        /// <param name="solid">機械の亀のように、別の面で描く物も壁に数えるか（岩の面を作るときは false）</param>
        public float Dist(Vector3 p, float g, bool solid)
        {
            float d = (p.y - g) * 0.86f, cut = -1e9f, hull = 1e9f, hatch = -1e9f; long key = Key(C(p.x), C(p.y), C(p.z)); if (key != lastKey) { lastKey = key; if (!grid.TryGetValue(key, out lastList)) lastList = null; } var L = lastList; if (L != null) for (int i = 0; i < L.Count; i++)
            {
                var c = prims[L[i]]; switch (c.kind) { case Kind.Rock: d = Mathx.Smin(d, Ellipsoid(p, c), c.k); break; case Kind.Pillar: d = Mathx.Smin(d, Capsule(p, c), c.k); break; case Kind.Slab: d = Mathx.Smin(d, Box(p, c), c.k); break; case Kind.Carve: cut = Mathf.Max(cut, -Capsule(p, c)); break; case Kind.Hull: if (solid) hull = Mathf.Min(hull, Mathf.Abs(Ellipsoid(p, c)) - c.k); break; case Kind.Hatch: if (solid && c.k > 0) hatch = Mathf.Max(hatch, -Capsule(p, c)); break; }
            }
            if (d < 3 && d > -4) d += Bumps(p, p.y - g); if (cut > -1e8f) d = Mathx.Smax(d, cut, 1.1f); return hull < 1e8f ? Mathf.Min(d, Mathf.Max(hull, hatch)) : d;
        }
        long lastKey = long.MinValue; List<int> lastList;
        // 溶岩の、ごつごつした面。大きなうねり・割れ目・小さなでこぼこ
        float Bumps(Vector3 p, float up) { float a = Mathx.Noise(p.x * 0.17f, p.y * 0.21f, p.z * 0.17f), b = Mathx.Noise(p.x * 0.46f + 9, p.y * 0.40f, p.z * 0.46f - 4); return (a * 0.62f + (1 - Mathf.Abs(b)) * 0.42f - 0.30f) * rough * Mathf.Clamp01(up * 0.5f + 0.12f); }
        public Vector3 Normal(Vector3 p, float e = 0.22f) { float a = Dist(p + new Vector3(e, -e, -e)), b = Dist(p + new Vector3(-e, -e, e)), c = Dist(p + new Vector3(-e, e, -e)), d = Dist(p + new Vector3(e, e, e)); var n = new Vector3(a - b - c + d, -a - b + c + d, -a + b - c + d); float l = n.magnitude; return l > 1e-6f ? n / l : Vector3.up; }

        /// <summary>体（半径 r の玉）を、岩の外へ押しもどす。当たった強さを返す（0 = 当たっていない）</summary>
        public float Push(ref Vector3 p, float r, ref Vector3 vel)
        {
            float hit = 0; for (int i = 0; i < 3; i++) { float d = Dist(p); if (d >= r) break; var n = Normal(p); p += n * Mathf.Min(r - d, 0.6f); float v = Vector3.Dot(vel, n); if (v < 0) { hit = Mathf.Max(hit, -v); vel -= n * v; } } return hit;
        }
        /// <summary>a から b へ見通せる所まで進んだ割合（0〜1）。カメラが岩へもぐらないように使う</summary>
        public float Sweep(Vector3 a, Vector3 b, float r) { var d = b - a; float L = d.magnitude, s = 0; if (L < 1e-4f) return 1; d /= L; for (int i = 0; i < 40 && s < L; i++) { float q = Dist(a + d * s) - r; if (q < 0.02f) return Mathf.Clamp01((s - 0.05f) / L); s += Mathf.Max(q * 0.8f, 0.06f); } return 1; }
    }
}
