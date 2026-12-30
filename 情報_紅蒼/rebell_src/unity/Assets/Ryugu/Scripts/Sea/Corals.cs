using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 岩の壁に生える、うちわの枝・ふさ・つつ・むちの形の生き物。暗い洞くつや谷に、色をそえる。
    /// 道にそって 12 m ごとに 1 つの面にまとめ、近づく前に、少しずつ作る。体は当たらない。形は私の創作なので、名前や種類は、どこにも書かない
    /// </summary>
    public sealed class Corals
    {
        const float PIECE = 12, SEE = 74, TAU = Mathf.PI * 2; public float budget = 1.5f;
        sealed class Piece { public GameObject g; public Mesh a, b; public MeshRenderer soft; public bool near; }
        readonly Dictionary<int, Piece> made = new Dictionary<int, Piece>(); readonly Level L; readonly Route route; readonly World world; readonly Transform root; readonly Material fan, soft, plain; readonly List<Vector4> clear = new List<Vector4>(); IEnumerator job; int jobAt; float phase;
        /// <summary>まだ作っていない、見える所の数</summary>
        public int Missing(float at) { int n = 0; for (int i = From(at); i <= To(at); i++) if (!made.ContainsKey(i)) n++; return n; } public int Points { get { int n = 0; foreach (var p in made.Values) { if (p.a != null) n += p.a.vertexCount; if (p.b != null) n += p.b.vertexCount; } return n; } }

        public Corals(Level level, Transform parent)
        {
            L = level; route = L.route; world = L.world; root = Prop.Make("Corals", null, null, parent, Vector3.zero, Quaternion.identity);
            fan = Prop.Mat(Color.white, 0.9f, Fan, true, 0, 0.35f); fan.SetFloat("_Cull", 0); fan.SetFloat(Prop.NEAR, 1); fan.SetShaderPassEnabled("SRPDefaultUnlit", false); soft = Prop.Mat(Color.white, 0.9f, null, false, 0.22f, 0.7f); soft.SetFloat("_Line", 0.7f); soft.EnableKeyword("_DOOR"); soft.SetFloat(Prop.NEAR, 1); plain = Prop.Mat(Color.white, 0.9f, null, false, 0.22f, 0.7f); foreach (var k in new[] { "SRPDefaultUnlit", "RyuguOcc" }) plain.SetShaderPassEnabled(k, false);    // 遠くでは、輪かく線と、足もとのかげを省く
        }
        /// <summary>ここ（場所と広さ）には生やさない：貝・網・空気のたまる所・機亀</summary>
        public void Keep(Vector3 p, float r) { clear.Add(new Vector4(p.x, p.y, p.z, r * r)); }
        static int From(float at) { return Mathx.Floor((at - 26) / PIECE); } static int To(float at) { return Mathx.Floor((at + SEE) / PIECE); }

        /// <param name="at">道の何 m の所にいるか</param><param name="tide">大潮の強さ（0〜1）。ゆれが速くなる</param>
        public void Tick(float dt, float at, float tide, float ms)
        {
            phase += dt * (1.1f + 3.4f * tide); var f = new Vector4(phase, 1 + 0.5f * tide, 0, 0); fan.SetVector(Prop.FLAP, f); soft.SetVector(Prop.FLAP, f); plain.SetVector(Prop.FLAP, f); int a = From(at), b = To(at); foreach (var h in made) if (h.Value.g != null) { bool on = h.Key >= a && h.Key <= b; if (h.Value.g.activeSelf != on) h.Value.g.SetActive(on); bool near = Mathf.Abs((h.Key + 0.5f) * PIECE - at) < 22; if (h.Value.soft != null && h.Value.near != near) { h.Value.near = near; h.Value.soft.sharedMaterial = near ? soft : plain; } }
            var w = System.Diagnostics.Stopwatch.StartNew(); while (w.Elapsed.TotalMilliseconds < ms)
            {
                if (job != null) { if (!job.MoveNext()) job = null; continue; } int i = Mathx.Floor(at / PIECE), n = 0; while (n < 2 * (b - a) + 2) { int q = i + ((n & 1) == 0 ? n / 2 : -(n + 1) / 2); if (q >= a && q <= b && !made.ContainsKey(q)) break; n++; } if (n >= 2 * (b - a) + 2) return; jobAt = i + ((n & 1) == 0 ? n / 2 : -(n + 1) / 2); job = Grow(jobAt);
            }
        }
        public void Kill() { foreach (var p in made.Values) { Prop.Kill(p.a); Prop.Kill(p.b); } made.Clear(); if (root != null) Prop.Kill(root.gameObject); }

        // ---------- 生やす所を決める ----------
        static readonly Color ORANGE = K(1.00f, 0.55f, 0.24f), RED = K(1.00f, 0.38f, 0.32f), YELLOW = K(1.00f, 0.82f, 0.32f), PINK = K(1.00f, 0.46f, 0.68f), VIOLET = K(0.70f, 0.50f, 1.00f), CREAM = K(1.00f, 0.92f, 0.80f), CYAN = K(0.44f, 0.88f, 0.98f), LILAC = K(0.84f, 0.76f, 1.00f); static Color K(float r, float g, float b) { return new Color(r, g, b, 1); }
        static readonly Color[][] SET = { new[] { ORANGE, PINK, YELLOW, RED, VIOLET, CREAM, ORANGE }, new[] { RED, ORANGE, VIOLET, CREAM }, new[] { YELLOW, ORANGE, CREAM, PINK, YELLOW }, new[] { VIOLET, CYAN, LILAC, PINK, CYAN }, new[] { LILAC, CREAM, PINK } };
        IEnumerator Grow(int i)
        {
            var P = new Piece(); float s0 = i * PIECE, mid = s0 + PIECE / 2; int k = s0 < -PIECE ? -1 : route.Scene(Mathf.Clamp(mid, 0, route.length)), set = k == 1 ? 0 : k == 2 ? 1 : k == 3 ? (mid < L.fall ? 2 : 3) : 4, groups = mid > route.length ? 0 : k == 1 ? 11 : k == 2 ? 6 : k == 3 ? 10 : k == 4 ? 4 : 0;
            if (groups > 0)
            {
                var F = new MeshKit(); var S = new MeshKit(); for (int c = 0; c < groups; c++)
                {
                    float sc = s0 + PIECE * H(i, c, 1), a0 = TAU * H(i, c, 2); int hue = (int)(H(i, c, 3) * SET[set].Length), n = 3 + (int)(4 * H(i, c, 4)), kind = (int)(H(i, c, 5) * 8); for (int j = 0; j < n; j++) { Colony(F, S, i * 64 + c, j, sc, a0, kind, SET[set], hue, j == 0 ? 1.25f : 1); yield return null; }
                }
                P.g = new GameObject("Corals " + i) { hideFlags = HideFlags.DontSave }; P.g.transform.SetParent(root, false); if (F.Count > 0) { P.a = F.Build("Coral fans", true); Prop.Make("fans", P.a, fan, P.g.transform, Vector3.zero, Quaternion.identity); yield return null; } if (S.Count > 0) { P.b = S.Build("Soft corals", true); P.soft = Prop.Make("soft", P.b, plain, P.g.transform, Vector3.zero, Quaternion.identity).GetComponent<MeshRenderer>(); }
            }
            made[i] = P;
        }
        static float H(int a, int b, int c) { return Mathx.Hash(a, b, c + 500); }

        /// <summary>道のまん中から、ある向きへ進んで当たった岩に、1 つ生やす</summary>
        void Colony(MeshKit F, MeshKit S, int g, int j, float sc, float a0, int kind, Color[] set, int hue, float big)
        {
            float s = sc + (H(g, j, 11) - 0.5f) * 3.4f, a = a0 + (H(g, j, 12) - 0.5f) * 0.75f; if (s < 0 || s > route.length) return; var p = route.At(s); var d = route.Dir(s); var r = Vector3.Cross(Vector3.up, d).normalized; var v = r * Mathf.Cos(a) + Vector3.Cross(d, r) * Mathf.Sin(a); float t = 1.0f, q = 9;
            for (int n = 0; n < 36 && t < 24; n++) { var w = p + v * t; q = world.Dist(w, world.ground(w.x, w.z), false); if (q < 0.05f) break; t += Mathf.Max(q * 0.85f, 0.10f); } if (q >= 0.05f) return; float room = t - 2.5f; if (room < 0.3f) return; var o = p + v * t; if ((o - L.wreckAt).sqrMagnitude < 17 * 17) return; foreach (var c in clear) if ((new Vector3(c.x, c.y, c.z) - o).sqrMagnitude < c.w) return;
            var m = world.Normal(o); bool floor = m.y > 0.62f, roof = m.y < -0.35f; float size = Mathf.Min(room * 0.55f, Mathf.Lerp(0.55f, 1.35f, H(g, j, 13)) * big); if (size < 0.22f) return;
            var col = set[(hue + (H(g, j, 14) < 0.22f ? 1 : 0)) % set.Length]; col = Color.Lerp(col, Color.white, 0.10f * H(g, j, 15)) * Mathf.Lerp(0.88f, 1.06f, H(g, j, 16)); var up = (m * (floor ? 0.5f : 0.9f) + Vector3.up * (roof ? -0.1f : 0.55f) + new Vector3(H(g, j, 17) - 0.5f, H(g, j, 18) - 0.5f, H(g, j, 19) - 0.5f) * 0.45f).normalized;
            var face = Vector3.ProjectOnPlane(-d + r * ((H(g, j, 20) - 0.5f) * 0.9f), up).normalized; var at = Matrix4x4.TRS(o - m * 0.05f, Quaternion.LookRotation(face, up), Vector3.one * size); F.at = S.at = at; int seed = g * 16 + j;
            // 壁 = うちわの枝が主役。天井 = 垂れる枝とふさ。床 = つつ・ふさ・むち（むちは、床と天井だけ）
            if (roof) { if (kind < 3) Sheet(F, seed, col, size); else if (kind < 5) Tuft(S, seed, col, size); else Whips(S, seed, col, size); } else if (floor) { if (kind < 3) Pipes(S, seed, col, size); else if (kind < 5) Tuft(S, seed, col, size); else if (kind < 6) Sheet(F, seed, col, size); else Whips(S, seed, col, size); } else if (kind < 6) Sheet(F, seed, col, size); else if (kind == 6) Pipes(S, seed, col, size); else Tuft(S, seed, col, size);
        }

        // ---------- 形（+y へのびる。大きさ 1） ----------
        /// <summary>うちわの形の枝。流れに向かって、おわんのように少し丸まる</summary>
        static void Sheet(MeshKit k, int seed, Color c, float size)
        {
            float wide = 0.95f + 0.35f * H(seed, 1, 30), tall = 0.95f + 0.3f * H(seed, 2, 30), bowl = 0.10f + 0.16f * H(seed, 3, 30), lean = 0.10f * (H(seed, 4, 30) - 0.5f), ph = H(seed, 5, 30) * 2; bool flip = H(seed, 6, 30) < 0.5f; int o = k.Patch(6, 6, (u, v) => { float x = (u - 0.5f) * 2; return new Vector3(x * 0.5f * wide + lean * v * v, v * tall, bowl * (x * x * 0.8f + v * v * 0.6f)); }, (u, v) => { var q = c * Mathf.Lerp(0.74f, 1.10f, v); q.a = 0.10f + 0.18f * v; return q; }, (u, v) => new Vector3(0.055f * size * v * v, 5, ph + 0.35f * u)); if (flip) for (int i = o; i < k.Count; i++) { var q = k.UvAt(i); k.Uv(i, new Vector2(1 - q.x, q.y)); }
        }
        /// <summary>太いくきの先に、丸いふさ</summary>
        static void Tuft(MeshKit k, int seed, Color c, float size)
        {
            float ph = H(seed, 1, 40) * 2; var pale = Color.Lerp(c, new Color(1, 0.96f, 0.92f), 0.62f); pale.a = 0.10f; int n = 4 + (int)(3 * H(seed, 2, 40)); var top = new Vector3(0, 0.34f, 0); int a = k.Count; k.color = pale; k.Tube(new[] { Vector3.zero, new Vector3(0, 0.18f, 0), top }, v => Mathf.Lerp(0.12f, 0.085f, v), 7);
            for (int i = 0; i < n; i++) { float w = (i + 0.4f * H(seed, i, 41)) / n * TAU, e = 0.35f + 0.75f * H(seed, i, 42); var d = new Vector3(Mathf.Cos(w) * Mathf.Sin(e), Mathf.Cos(e), Mathf.Sin(w) * Mathf.Sin(e)); var q = top + d * (0.24f + 0.16f * H(seed, i, 43)); k.color = pale; k.Tube(new[] { top - d * 0.03f, Vector3.Lerp(top, q, 0.5f) + Vector3.up * 0.02f, q }, v => 0.052f - 0.016f * v, 5); for (int b = 0; b < 2; b++) { var z = q + new Vector3(H(seed, i * 3 + b, 44) - 0.5f, H(seed, i * 3 + b, 45) - 0.30f, H(seed, i * 3 + b, 46) - 0.5f) * 0.20f; var y = c * (0.86f + 0.22f * H(seed, i * 3 + b, 47)); y.a = 0.26f; k.color = y; k.Ball(z, Vector3.one * (0.100f + 0.045f * H(seed, i * 3 + b, 48)), 6, 4); } }
            Sway(k, a, size, 0.05f, ph);
        }
        /// <summary>つつの群れ。口の中は暗い</summary>
        static void Pipes(MeshKit k, int seed, Color c, float size)
        {
            int n = 3 + (int)(4 * H(seed, 1, 50)); for (int i = 0; i < n; i++) { float w = i * 2.4f + H(seed, i, 51), e = i == 0 ? 0 : 0.10f + 0.055f * i, h = (i == 0 ? 0.92f : 0.34f + 0.42f * H(seed, i, 52)), r = 0.075f + 0.045f * H(seed, i, 53); var o = new Vector3(Mathf.Cos(w) * e, 0, Mathf.Sin(w) * e); var t = o * 1.5f + new Vector3(0, h, 0); var q = c * (0.84f + 0.2f * H(seed, i, 54)); q.a = 0.12f; k.color = q; k.Tube(new[] { o, Vector3.Lerp(o, t, 0.5f) + new Vector3(0.02f, 0, 0), t }, v => r * (0.80f + 0.30f * v), 9); k.color = new Color(c.r * 0.22f, c.g * 0.18f, c.b * 0.26f, 0); k.Ball(t - new Vector3(0, 0.004f, 0), new Vector3(r * 0.86f, 0.012f, r * 0.86f), 9, 4); }
        }
        /// <summary>細いむちが、上へのびて、先だけ光る</summary>
        static void Whips(MeshKit k, int seed, Color c, float size)
        {
            int n = 5 + (int)(4 * H(seed, 1, 60)); for (int i = 0; i < n; i++) { float w = H(seed, i, 61) * TAU, e = 0.04f + 0.20f * H(seed, i, 62), h = 0.7f + 0.75f * H(seed, i, 63), l = 0.16f + 0.22f * H(seed, i, 64); var d = new Vector3(Mathf.Cos(w), 0, Mathf.Sin(w)); var z = new Vector3(-d.z, 0, d.x) * (l * (H(seed, i, 66) < 0.5f ? 0.5f : -0.5f)); int a = k.Count; k.color = c; k.Tube(new[] { d * e, d * (e + l * 0.55f) + z * 0.7f + Vector3.up * (h * 0.36f), d * (e + l * 0.5f) - z * 0.8f + Vector3.up * (h * 0.74f), d * (e + l * 1.3f) + z * 0.5f + Vector3.up * h }, v => 0.016f - 0.008f * v, 5); int row = 6; for (int p = a; p < k.Count; p++) { float v = (p - a) / row / 9f; var q = c * Mathf.Lerp(0.62f, 1.15f, v); q.a = 0.08f + 0.60f * v * v * v; k.Paint(p, q); } Sway(k, a, size, 0.16f, H(seed, i, 65) * 2); }
        }
        /// <summary>先へ行くほど大きくゆれる（高さは、置いた向きにそって測る）</summary>
        static void Sway(MeshKit k, int from, float size, float amp, float ph) { var o = k.at.MultiplyPoint3x4(Vector3.zero); Vector3 y = k.at.GetColumn(1); float l = y.magnitude; y /= l; for (int i = from; i < k.Count; i++) { float h = Vector3.Dot(k[i] - o, y) / l; k.Bend(i, new Vector3(amp * size * h * h, 5, ph + h * 0.3f)); } }

        // ---------- うちわの枝の絵（a = 枝のある所） ----------
        static Texture2D fanT; static Texture2D Fan { get { if (fanT != null) return fanT; const int W = 256; var a = new float[W * W];
            void Dot(float x0, float y0, float x1, float y1, float r0, float r1) { float m = Mathf.Max(r0, r1) + 1.2f; int xa = Mathf.Max(0, (int)(Mathf.Min(x0, x1) - m)), xb = Mathf.Min(W - 1, (int)(Mathf.Max(x0, x1) + m)), ya = Mathf.Max(0, (int)(Mathf.Min(y0, y1) - m)), yb = Mathf.Min(W - 1, (int)(Mathf.Max(y0, y1) + m)); float dx = x1 - x0, dy = y1 - y0, q = Mathf.Max(1e-4f, dx * dx + dy * dy); for (int y = ya; y <= yb; y++) for (int x = xa; x <= xb; x++) { float t = Mathf.Clamp01(((x + 0.5f - x0) * dx + (y + 0.5f - y0) * dy) / q), X = x0 + dx * t - x - 0.5f, Y = y0 + dy * t - y - 0.5f, c = Mathf.Clamp01(Mathf.Lerp(r0, r1, t) + 0.6f - Mathf.Sqrt(X * X + Y * Y)); if (c > a[y * W + x]) a[y * W + x] = c; } }
            int id = 0; void Twig(float x, float y, float w, float len, float r, int n) { float bend = (H(id++, 1, 70) - 0.5f) * 0.36f; float px = x, py = y; for (int i = 1; i <= 4; i++) { w += bend / 4; float qx = px + Mathf.Sin(w) * len / 4, qy = py + Mathf.Cos(w) * len / 4; float ex = (qx - 128) / 121, ey = (qy - 126) / 124; if (ex * ex + ey * ey > 1) { Dot(px, py, qx, qy, r, r * 0.6f); return; } Dot(px, py, qx, qy, r, r * 0.96f); px = qx; py = qy; } if (n == 0) return; float s = 0.20f + 0.20f * H(id++, 2, 70), z = 0.80f + 0.12f * H(id++, 3, 70); Twig(px, py, w - s, len * z, Mathf.Max(r * 0.80f, 1.25f), n - 1); Twig(px, py, w + s * (0.8f + 0.5f * H(id++, 4, 70)), len * (z - 0.05f), Mathf.Max(r * 0.78f, 1.25f), n - 1); }
            Dot(128, 0, 128, 26, 7.5f, 6.0f); for (int i = 0; i < 5; i++) Twig(128, 22 + i % 2 * 5, (i - 2) * 0.46f, 40, 4.4f, 6); var c32 = new Color32[W * W]; for (int i = 0; i < a.Length; i++) { byte g = (byte)(205 + 50 * (i / W) / (W - 1f)); c32[i] = new Color32(g, g, g, (byte)(255 * a[i])); } fanT = new Texture2D(W, W, TextureFormat.RGBA32, true, true) { name = "Coral fan", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave }; fanT.SetPixels32(c32); fanT.Apply(true, true); return fanT; } }
    }
}
