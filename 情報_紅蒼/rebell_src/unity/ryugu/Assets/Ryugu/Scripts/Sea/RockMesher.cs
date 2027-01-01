using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Ryugu
{
    /// <summary>World の式から、見える岩の面を作る（面の近くの小さな箱だけを調べる）。1 かたまり = N×N×N の箱</summary>
    public static class RockMesher
    {
        public const int N = 16; static readonly float[] v = new float[(N + 2) * (N + 2) * (N + 2)]; static readonly int[] id = new int[(N + 2) * (N + 2) * (N + 2)];
        static readonly List<Vector3> P = new List<Vector3>(), Q = new List<Vector3>(); static readonly List<Color32> K = new List<Color32>(); static readonly List<int> T = new List<int>();
        static int I(int x, int y, int z) { return x + (N + 2) * (y + (N + 2) * z); }

        // ---------- 砂地の高さの控え：1 かたまりの中では、同じ柱の高さを何度も使う ----------
        const int M = 4, H = N + 2 + M * 2; static readonly float[] high = new float[H * H]; static float hx, hz, hs; static World world;
        static void Columns(World w, Vector3 o, float s) { world = w; hs = s; hx = o.x - M * s; hz = o.z - M * s; for (int z = 0; z < H; z++) for (int x = 0; x < H; x++) high[x + H * z] = w.ground(hx + x * s, hz + z * s); }
        static float Ground(float x, float z) { float u = Mathf.Clamp((x - hx) / hs, 0, H - 1.001f), v = Mathf.Clamp((z - hz) / hs, 0, H - 1.001f); int i = (int)u, j = (int)v; u -= i; v -= j; int k = i + H * j; float a = high[k] + (high[k + 1] - high[k]) * u, b = high[k + H] + (high[k + H + 1] - high[k + H]) * u; return a + (b - a) * v; }
        static float D(Vector3 p) { return world.Dist(p, Ground(p.x, p.z), false); }
        static Vector3 Normal(Vector3 p, float e) { float a = D(p + new Vector3(e, -e, -e)), b = D(p + new Vector3(-e, -e, e)), c = D(p + new Vector3(-e, e, -e)), d = D(p + new Vector3(e, e, e)); var n = new Vector3(a - b - c + d, -a - b + c + d, -a + b - c + d); float l = n.magnitude; return l > 1e-6f ? n / l : Vector3.up; }
        /// <summary>控えを使った答えと、本当の答えとの差（検査用）</summary>
        public static float Error(World w, Vector3 o, float s, Vector3 p) { Columns(w, o, s); return Mathf.Abs(D(p) - w.Dist(p, w.ground(p.x, p.z), false)); }

        /// <summary>原点 o から、1 ます s（m）の箱 1 つぶん。面が無ければ null</summary>
        public static Mesh Chunk(World w, Vector3 o, float s) { Mesh m = null; for (var e = Build(w, o, s); e.MoveNext();) m = e.Current; return m; }
        /// <summary>同じ物を、少しずつ作る（MoveNext 1 回が 1 ミリ秒前後）。最後に渡すのが、できた面。いちどに動かせるのは 1 つだけ</summary>
        public static IEnumerator<Mesh> Build(World w, Vector3 o, float s)
        {
            float half = N * s * 0.5f; var mid = o + Vector3.one * half; if (Mathf.Abs(w.Dist(mid, w.ground(mid.x, mid.z), false)) > half * 1.7321f * 1.30f + 1.2f) yield break; Columns(w, o, s); yield return null;
            // 6×6×6 の小さな箱ごとに、まん中を調べて、面から遠い箱は中を調べない
            const int B = 6; float far = B * 0.5f * s * 1.7321f * 1.30f + 1.2f; bool pos = false, neg = false; for (int bz = 0; bz < N + 2; bz += B) for (int by = 0; by < N + 2; by += B) for (int bx = 0; bx < N + 2; bx += B)
            {
                float c = D(o + new Vector3(bx + 2.5f, by + 2.5f, bz + 2.5f) * s); if (Mathf.Abs(c) > far) { if (c > 0) pos = true; else neg = true; for (int z = bz; z < bz + B; z++) for (int y = by; y < by + B; y++) for (int x = bx; x < bx + B; x++) v[I(x, y, z)] = c; continue; }
                for (int z = bz; z < bz + B; z++) for (int x = bx; x < bx + B; x++) { float g = high[x + M + H * (z + M)]; for (int y = by; y < by + B; y++) { float d = w.Dist(o + new Vector3(x, y, z) * s, g, false); v[I(x, y, z)] = d; if (d > 0) pos = true; else neg = true; } }
                yield return null;
            }
            if (!pos || !neg) yield break;
            P.Clear(); Q.Clear(); K.Clear(); T.Clear();
            for (int z = 0; z < N + 1; z++) { yield return null; for (int y = 0; y < N + 1; y++) for (int x = 0; x < N + 1; x++)
            {
                // ますの 12 本の辺で、水と岩の境目を平均した所に点を置く
                id[I(x, y, z)] = -1; int n = 0; Vector3 c = Vector3.zero; for (int a = 0; a < 3; a++) for (int e = 0; e < 4; e++)
                {
                    int p = e & 1, q = e >> 1, x0 = a == 0 ? 0 : p, y0 = a == 1 ? 0 : a == 0 ? p : q, z0 = a == 2 ? 0 : q; if (a == 2) { x0 = p; y0 = q; } int x1 = x0 + (a == 0 ? 1 : 0), y1 = y0 + (a == 1 ? 1 : 0), z1 = z0 + (a == 2 ? 1 : 0);
                    float d0 = v[I(x + x0, y + y0, z + z0)], d1 = v[I(x + x1, y + y1, z + z1)]; if (d0 > 0 == d1 > 0) continue; float t = d0 / (d0 - d1); c += new Vector3(x + x0 + (x1 - x0) * t, y + y0 + (y1 - y0) * t, z + z0 + (z1 - z0) * t); n++;
                }
                if (n == 0) continue; var wp = o + c * (s / n); id[I(x, y, z)] = P.Count; P.Add(wp); var m = Normal(wp, s * 0.45f); Q.Add(m);
                // 点の色：r = くぼみの暗さ、g = 砂の地面か（1）岩か（0）、b = 場所ごとの色むら、a = 上を向いたかど
                float ao = 0; for (int i = 1; i <= 3; i++) { float h = i * 0.72f; ao += Mathf.Clamp01(1 - D(wp + m * h) / h) / i; } ao = 1 - Mathf.Clamp01(ao * 0.70f); float up = wp.y - Ground(wp.x, wp.z);
                K.Add(new Color32((byte)(ao * 255), (byte)(Mathx.Step(0.55f, 0.05f, up) * Mathx.Step(0.45f, 0.8f, m.y) * 255), (byte)((Mathx.Noise(wp.x * 0.09f, wp.y * 0.13f, wp.z * 0.09f) * 0.5f + 0.5f) * 255), (byte)(Mathf.Clamp01((D(wp - m * 0.9f) + 0.9f) / 0.9f) * 255)));
            } }
            yield return null; for (int z = 1; z < N + 1; z++) for (int y = 1; y < N + 1; y++) for (int x = 1; x < N + 1; x++)
            {
                float d0 = v[I(x, y, z)]; bool s0 = d0 > 0;
                if (x <= N && s0 != v[I(Mathf.Min(x + 1, N + 1), y, z)] > 0) Quad(I(x, y - 1, z - 1), I(x, y, z - 1), I(x, y, z), I(x, y - 1, z), s0);
                if (s0 != v[I(x, Mathf.Min(y + 1, N + 1), z)] > 0) Quad(I(x - 1, y, z - 1), I(x - 1, y, z), I(x, y, z), I(x, y, z - 1), s0);
                if (s0 != v[I(x, y, Mathf.Min(z + 1, N + 1))] > 0) Quad(I(x - 1, y - 1, z), I(x, y - 1, z), I(x, y, z), I(x - 1, y, z), s0);
            }
            if (T.Count == 0) yield break; yield return null; var r = new Mesh { name = "Rock", hideFlags = HideFlags.DontSave, indexFormat = P.Count > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 }; r.SetVertices(P); r.SetNormals(Q); r.SetColors(K); r.SetTriangles(T, 0, true); r.UploadMeshData(true); yield return r;
        }
        static void Quad(int a, int b, int c, int d, bool flip) { a = id[a]; b = id[b]; c = id[c]; d = id[d]; if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) { T.Add(a); T.Add(c); T.Add(b); T.Add(a); T.Add(d); T.Add(c); } else { T.Add(a); T.Add(b); T.Add(c); T.Add(a); T.Add(c); T.Add(d); } }
    }
}
