using System;
using System.Collections.Generic;

namespace Tsuru
{
    /// <summary>一まとまりの場所。床の高さと、壁までの距離（通れる所が +）を、ます目で持つ。道案内（主人公のほうへ、壁をよけて近づく向き）もここで作る</summary>
    public sealed class Field
    {
        public readonly int W, H; public readonly float cell, x0, z0; readonly float[] ht, sd; public float ceil = 99; public readonly Js head; /// <summary>空の下で、カメラの前をふさぐ高い物（x0 z0 x1 z1 てっぺん）。カメラは、その上へ逃げる</summary>
        public readonly List<float[]> tall = new List<float[]>();
        /// <summary>札の結界。線の上は通れない（戦いのあいだだけ閉じる所）</summary>
        public sealed class Bar { public string id; public float ax, az, bx, bz; public bool on, on0; }
        public readonly List<Bar> bars = new List<Bar>(); public readonly Dictionary<string, Js> spots = new Dictionary<string, Js>();
        public Field(Pack p)
        {
            head = p.head; var g = head["grid"]; W = g.I("w"); H = g.I("h"); cell = g.F("cell"); x0 = g.F("x0"); z0 = g.F("z0"); ceil = head.F("ceil", 99); ht = p.F("ht"); sd = p.F("sd");
            var B = head["bars"]; foreach (var k in B.Keys) { var b = B[k]; bars.Add(new Bar { id = k, ax = b[0].Num, az = b[1].Num, bx = b[2].Num, bz = b[3].Num, on = b.Count > 4 && b[4].True, on0 = b.Count > 4 && b[4].True }); }
            var Q = head["tall"]; for (int i = 0; Q != null && i < Q.Count; i++) tall.Add(new[] { Q[i][0].Num, Q[i][1].Num, Q[i][2].Num, Q[i][3].Num, Q[i][4].Num });
            var S = head["spots"]; foreach (var k in S.Keys) spots[k] = S[k]; FW = 128; flow = new float[FW * FW]; queue = new int[FW * FW * 2];
        }
        /// <summary>検査用：何も無い広場</summary>
        public Field(int w, int h, float c)
        {
            W = w; H = h; cell = c; x0 = -w * c / 2; z0 = -h * c / 2; ht = new float[w * h]; sd = new float[w * h]; head = Js.Null; for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) sd[j * w + i] = Math.Min(Math.Min(i, w - 1 - i), Math.Min(j, h - 1 - j)) * c - 1; FW = 128; flow = new float[FW * FW]; queue = new int[FW * FW * 2];
        }
        float Bil(float[] a, float x, float z)
        {
            float u = (x - x0) / cell, v = (z - z0) / cell; u = Mt.Clamp(u, 0, W - 1.001f); v = Mt.Clamp(v, 0, H - 1.001f); int i = (int)u, j = (int)v; float f = u - i, g = v - j; int k = j * W + i; return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + W] * (1 - f) + a[k + W + 1] * f) * g;
        }
        public float Height(float x, float z) { return Bil(ht, x, z); }
        public float Height(V3 p) { return Bil(ht, p.x, p.z); }
        /// <summary>壁までの距離。壁の中は −</summary>
        public float Sd(float x, float z) { return Bil(sd, x, z); }
        public bool Spot(string k, out V3 p, out float yaw, out float r)
        {
            p = V3.zero; yaw = 0; r = 0; if (k == null || !spots.TryGetValue(k, out var s)) return false; p = new V3(s[0].Num, 0, s[1].Num); yaw = s.Count > 2 ? s[2].Num * Mt.D2R : 0; r = s.Count > 3 ? s[3].Num : 0; p.y = Height(p); return true;
        }
        /// <summary>壁と結界から押し出す。ぶつかったら true</summary>
        public bool Push(ref V3 p, float r, bool useBars = true)
        {
            bool hit = false; for (int n = 0; n < 4; n++)
            {
                float d = Sd(p.x, p.z); if (d >= r) break; hit = true; float e = cell; float gx = Sd(p.x + e, p.z) - Sd(p.x - e, p.z), gz = Sd(p.x, p.z + e) - Sd(p.x, p.z - e), l = MathF.Sqrt(gx * gx + gz * gz); if (l < 1e-5f) { p.x += 0.05f; break; } float k = MathF.Min(r - d + 0.002f, 0.6f) / l; p.x += gx * k; p.z += gz * k;
            }
            if (useBars) for (int i = 0; i < bars.Count; i++) { var b = bars[i]; if (!b.on) continue; float dx = b.bx - b.ax, dz = b.bz - b.az, q = dx * dx + dz * dz, t = Mt.Sat(((p.x - b.ax) * dx + (p.z - b.az) * dz) / q), nx = p.x - b.ax - dx * t, nz = p.z - b.az - dz * t, l = MathF.Sqrt(nx * nx + nz * nz), w = r + 0.25f; if (l < w) { hit = true; if (l < 1e-4f) { nx = dz; nz = -dx; l = MathF.Sqrt(q); } p.x += nx / l * (w - l); p.z += nz / l * (w - l); } }
            return hit;
        }
        /// <summary>歩けないが、空いている所（屋根の外の空、堀や池の上）。カメラだけは出られる。[x0, z0, x1, z1, いちばん低い高さ]</summary>
        public bool Open(V3 p) { if (sky == null) { sky = new List<float[]>(); var S = head == null ? null : head["aki"]; for (int i = 0; S != null && i < S.Count; i++) { var r = S[i]; sky.Add(new[] { r[0].Num, r[1].Num, r[2].Num, r[3].Num, r.Count > 4 ? r[4].Num : -99 }); } } for (int i = 0; i < sky.Count; i++) { var r = sky[i]; if (p.x > r[0] && p.x < r[2] && p.z > r[1] && p.z < r[3] && p.y > r[4]) return true; } return false; }
        List<float[]> sky;
        /// <summary>カメラの通れない所</summary>
        public bool Shut(V3 p) { return p.y > ceil - 0.18f || Sd(p.x, p.z) < 0.24f && !Open(p); }
        public Bar GetBar(string id) { for (int i = 0; i < bars.Count; i++) if (bars[i].id == id) return bars[i]; return null; }
        /// <summary>a から b まで、壁にさえぎられずに見通せるか（r = 体の太さ）</summary>
        public bool Clear(V3 a, V3 b, float r = 0.1f)
        {
            float dx = b.x - a.x, dz = b.z - a.z, l = MathF.Sqrt(dx * dx + dz * dz); if (l < 0.05f) return true; dx /= l; dz /= l; float t = 0; for (int n = 0; n < 60 && t < l; n++) { float d = Sd(a.x + dx * t, a.z + dz * t); if (d < r) return false; t += MathF.Max(d - r * 0.5f, 0.12f); } return true;
        }

        // ---- 道案内 ----
        readonly int FW; readonly float[] flow; readonly int[] queue; const float FC = 0.5f; float fx, fz; public bool hasFlow;
        /// <summary>主人公の足もとから、通れる所を広がって、道のりを書く（32 m 四方）</summary>
        public void Flow(V3 at)
        {
            fx = MathF.Floor(at.x / FC) * FC - FW * FC / 2; fz = MathF.Floor(at.z / FC) * FC - FW * FC / 2; for (int i = 0; i < flow.Length; i++) flow[i] = 1e9f; int a = 0, b = 0, m = queue.Length, c = FW / 2 * FW + FW / 2; queue[b++] = c; flow[c] = 0; int guard = 0;
            while (a != b && guard++ < 60000)
            {
                int k = queue[a++]; if (a == m) a = 0; int i = k % FW, j = k / FW; float f = flow[k]; for (int q = 0; q < 8; q++)
                {
                    int u = i + DX[q], v = j + DZ[q]; if (u < 0 || v < 0 || u >= FW || v >= FW) continue; int e = v * FW + u; float g = f + (q < 4 ? 1 : 1.4142f); if (g >= flow[e] - 0.01f) continue; float s = Sd(fx + (u + 0.5f) * FC, fz + (v + 0.5f) * FC); if (s < 0.28f) continue; if (s < 0.7f) g += 0.6f; if (g >= flow[e] - 0.01f) continue; flow[e] = g; queue[b++] = e; if (b == m) b = 0;
                }
            }
            hasFlow = true;
        }
        static readonly int[] DX = { 1, -1, 0, 0, 1, 1, -1, -1 }, DZ = { 0, 0, 1, -1, 1, -1, 1, -1 };
        /// <summary>道のり（m）。届かなければ大きな数</summary>
        public float Far(V3 p) { int i = (int)MathF.Floor((p.x - fx) / FC), j = (int)MathF.Floor((p.z - fz) / FC); return i < 0 || j < 0 || i >= FW || j >= FW ? 1e9f : flow[j * FW + i] * FC; }
        /// <summary>主人公のほうへ、壁をよけて近づく向き</summary>
        public V3 Toward(V3 p, V3 hero)
        {
            int i = (int)MathF.Floor((p.x - fx) / FC), j = (int)MathF.Floor((p.z - fz) / FC); if (i < 1 || j < 1 || i >= FW - 1 || j >= FW - 1) return (hero - p).Ground.Unit; float best = flow[j * FW + i]; V3 o = V3.zero; if (best > 1e8f) return (hero - p).Ground.Unit;
            for (int q = 0; q < 8; q++) { float f = flow[(j + DZ[q]) * FW + i + DX[q]]; if (f > 1e8f) continue; float w = best - f; if (w > 0) { float l = q < 4 ? 1 : 0.7071f; o.x += DX[q] * l * w * w; o.z += DZ[q] * l * w * w; } } return o.Sq < 1e-6f ? (hero - p).Ground.Unit : o.Unit;
        }
    }
}
