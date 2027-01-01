using System.Collections.Generic;
using UnityEngine;

namespace Shio
{
    /// <summary>塔の形。奄美の夜光貝のように、ねじれながら登るすじ。大きな段、浮き石、貝の皿のような場、滝、海、島の影</summary>
    public sealed partial class RoomView
    {
        static Vector3 C(float deg, float r, float y) { float t = deg * Mathf.Deg2Rad; return new Vector3(Mathf.Sin(t) * r, y, Mathf.Cos(t) * r); }
        static float Core(float y) { return Room.Core(Mathf.Min(y, 99.98f)); }
        static Matrix4x4 Wall(float deg, float r, float y, float pitch = 0) { return Matrix4x4.TRS(C(deg, r, y), Quaternion.Euler(pitch, deg, 0), Vector3.one); }
        /// <summary>高さとともに、すじが回っていく角度</summary>
        static float Twist(float y) { return y * 1.30f; }
        static readonly float[] OBI = { -1.2f, 8.4f, 17.6f, 27.4f, 37.6f, 47.4f, 57.6f, 67.4f, 77.6f, 86.6f };
        static Color Mix(Color a, Color b, float t) { return Color.Lerp(a, b, t); }

        void Build()
        {
            to = root.transform; Shin(); Shima(); Umi(); for (int i = 0; i < 6; i++) { to = group[i].transform; Michi(i); if (i == 0) Nagisa(); else if (i == 5) Itadaki(); else Ba(i); }
        }
        void Fine(int i, Transform t) { fine[i].Add(t.gameObject); }

        // ---- 芯 ----
        /// <summary>その壁の所を、大きな段か場が通るか</summary>
        bool Toru(float deg, float y0, float y1, float half)
        {
            foreach (var q in room.arcs) { float mid = (q.a0 + q.a1) * 0.5f, h = (q.a1 - q.a0) * 0.5f, d = Mathf.DeltaAngle(mid, deg); if (Mathf.Abs(d) > h + half) continue; float y = Mathf.Lerp(q.y0, q.y1, (d + h) / (2 * h)), m = (q.y1 - q.y0) / (2 * h) * half; if (y + m > y0 - 0.3f && y - m - 2.6f < y1) return true; }
            for (int i = 1; i < 5; i++) { var h = room.halls[i]; if (Mathf.Abs(Mathf.DeltaAngle(h.dir, deg)) < 62 && h.c.y > y0 - 0.3f && h.c.y - 9 < y1) return true; } return false;
        }
        void Shin()
        {
            float[] cut = { -8, 16, 36, 56, 76, 100 }; for (int s = 0; s < 5; s++)
            {
                var k = new MeshKit(); float A = cut[s], B = cut[s + 1]; int nu = 72, nv = Mathf.CeilToInt((B - A) / 1.25f), o = k.Count; for (int j = 0; j <= nv; j++) for (int i = 0; i <= nu; i++) { float y = Mathf.Lerp(A, B, (float)j / nv), a = 360f * i / nu, r = Core(y); K(k, 1, 0, 0.35f, Mix(STONE, DARK, 0.25f + 0.35f * Mathf.Clamp01((6 - y) / 8))); k.Point(C(a, r, y), new Vector2(a * Mathf.Deg2Rad * 8.6f * 0.5f, y * 0.5f)); } for (int j = 0; j < nv; j++) for (int i = 0; i < nu; i++) { int a = o + j * (nu + 1) + i, d = a + nu + 1; k.Quad(a, a + 1, d + 1, d); } Put("Shin" + s, k.Build("shin" + s), stone);
                // ねじれて登る、貝のすじ
                var g = new MeshKit(); for (int n = 0; n < 12; n++) { float y0 = Mathf.Max(A, -2), y1 = Mathf.Min(B, 96); int m = Mathf.CeilToInt((y1 - y0) / 1.4f), b = g.Count; float[] X = { -0.62f, -0.30f, 0.0f, 0.30f, 0.62f }, Z = { -0.15f, 0.30f, 0.42f, 0.30f, -0.15f }; for (int j = 0; j <= m; j++) { float y = Mathf.Lerp(y0, y1, (float)j / m), r = Core(y), w = 0.75f + 0.25f * r / 9; for (int e = 0; e < 5; e++) { K(g, 3, e == 2 ? 0.10f : 0, (n * 0.37f) % 1, SHELL); g.Point(C(n * 30 + Twist(y) + X[e] * w / r * Mathf.Rad2Deg, r + Z[e], y), new Vector2(e, y)); } } for (int j = 0; j < m; j++) for (int e = 0; e < 4; e++) { int p = b + j * 5 + e, d = p + 5; g.Quad(p, p + 1, d + 1, d); } } Put("Suji" + s, g.Build("suji" + s), stone);
                // 帯と、窓
                var f = new MeshKit(); for (int j = 0; j < OBI.Length; j++) { float y = OBI[j]; if (y < A || y >= B) continue; float r = Core(y); K(f, 0, 0, 0.3f, PALE); Lathe(f, Vector3.up * y, new[] { P(r - 0.1f, -0.42f), P(r + 0.34f, -0.30f), P(r + 0.40f, 0.02f) }, 72); K(f, 0, 1.0f, 0.14f, STONE); Lathe(f, Vector3.up * y, new[] { P(r + 0.36f, 0.02f), P(r + 0.36f, 0.09f) }, 72); K(f, 0, 0, 0.5f, PALE); Lathe(f, Vector3.up * y, new[] { P(r + 0.44f, 0.09f), P(r + 0.44f, 0.34f), P(r - 0.05f, 0.46f) }, 72); }
                for (int j = 0; j + 1 < OBI.Length; j++) for (int n = 0; n < 12; n++) { float y = OBI[j] + 2.0f, h = 4.7f, ym = y + h * 0.5f; if (ym < A || ym >= B) continue; float deg = n * 30 + 15 + Twist(ym), s0 = Mathx.Hash(n, j, 81); if (j < 1 || Toru(deg, y, y + h + 0.6f, 8) || s0 < 0.22f) continue; Mado(f, deg, y, h, s0); }
                Put("Mado" + s, f.Build("mado" + s, true), stone);
            }
            Taki();
        }
        /// <summary>壁の窓：アーチのわくと、うす明かりの三日月</summary>
        void Mado(MeshKit k, float deg, float y, float h, float s)
        {
            float w = 0.92f, sp = h - w, r = Core(y + h * 0.5f), dz = 0.30f; k.at = Wall(deg, r, y, (Core(y) - Core(y + h)) / h * -Mathf.Rad2Deg * 0); float lean = (Core(y + h) - Core(y)) / h; Vector3 F(float x, float v, float z) { return new Vector3(x, v, z + lean * (v - h * 0.5f) - x * x / (2 * r)); }
            // おく（暗い板と光）
            { var ita = new Color(0.10f, 0.13f, 0.40f, 0); K(k, 0, 0.42f, s, ita); int o = k.Count; k.Point(F(0, sp * 0.5f, 0.05f), Vector2.zero); int n = 18; for (int i = 0; i <= n + 2; i++) { Vector3 p = i == 0 ? F(-w, 0, 0.05f) : i == n + 2 ? F(w, 0, 0.05f) : F(-Mathf.Cos(Mathf.PI * (i - 1) / n) * w, sp + Mathf.Sin(Mathf.PI * (i - 1) / n) * w, 0.05f); K(k, 0, i == 0 || i == n + 2 ? 0.95f : 0.20f, s, ita); k.Point(p, new Vector2(p.x, p.y)); if (i > 0) k.Tri(o, o + i + 1, o + i); } k.Tri(o, o + 1, o + n + 3); }
            // わく
            int N = 20; for (int L = 0; L < 2; L++) { K(k, 0, L == 1 ? 0.95f : 0, s, L == 1 ? STONE : PALE); int o = k.Count; float a0 = L == 0 ? w : w - 0.05f, a1 = L == 0 ? w + 0.30f : w, z = L == 0 ? dz : 0.10f; for (int i = 0; i <= N; i++) { float u = (float)i / N, len = sp * 2 + Mathf.PI * w, q = u * len; Vector2 c, d; if (q < sp) { c = P(-1, 0); d = P(0, q); } else if (q > len - sp) { c = P(1, 0); d = P(0, len - q); } else { float t = (q - sp) / w; c = P(-Mathf.Cos(t), Mathf.Sin(t)); d = P(0, sp); } k.Point(F(c.x * a0 + d.x, c.y * a0 + d.y, 0), new Vector2(q, 0)); k.Point(F(c.x * a0 + d.x, c.y * a0 + d.y, z), new Vector2(q, 0.2f)); k.Point(F(c.x * a1 + d.x, c.y * a1 + d.y, z), new Vector2(q, 0.5f)); k.Point(F(c.x * a1 + d.x, c.y * a1 + d.y, -0.2f), new Vector2(q, 0.8f)); } for (int i = 0; i < N; i++) for (int e = 0; e < 3; e++) { int p = o + i * 4 + e; k.Quad(p, p + 1, p + 5, p + 4); } }
            K(k, 0, 0, s, PALE); Box(k, F(0, -0.14f, 0.18f), new Vector3(w + 0.45f, 0.14f, 0.30f), 0.05f, true); var at = k.at; k.at = at * Matrix4x4.Translate(F(0, sp * 0.62f, 0.12f)); Crest(k, Vector3.zero, 0.55f, 0.05f, 1.25f, s, 0, 12); k.at = Matrix4x4.identity;
        }
        /// <summary>壁を伝う滝。段か場にぶつかる所まで</summary>
        void Taki()
        {
            var f = new MeshKit(); for (int n = 0; n < 12; n++) for (int j = 1; j < OBI.Length; j++) { float y = OBI[j] - 0.3f, deg = n * 30 + 15 + Twist(y - 3), s = Mathx.Hash(n, j, 33); if (s > 0.26f || Toru(deg, y - 5, y, 5)) continue; float low = y; while (low > 0.2f && y - low < 24 && !Toru(deg, low - 0.6f, low, 5)) low -= 0.5f; if (y - low < 4) continue; Otosu(f, C(deg, Core(y) + 0.42f, y), deg, 0.7f + 2.2f * s, y - low, 0, low < 0.6f || Toru(deg, low - 0.7f, low, 5)); }
            Put("Taki", f.Build("taki", true), falls);
        }
        /// <summary>落ちる水。o = 上のはし、deg = 向き、w = 半分のはば、L = 長さ、go = 前へ出る分、hit = 下が何かにあたる（しぶき）</summary>
        void Otosu(MeshKit f, Vector3 o, float deg, float w, float L, float go, bool hit)
        {
            var at = f.at; f.at = Matrix4x4.TRS(o, Quaternion.Euler(0, deg, 0), Vector3.one); float s = Mathx.Hash((int)(o.x * 9), (int)(o.y * 9), (int)(o.z * 9)); int nv = Mathf.Max(6, (int)(L / 2)); for (int q = 0; q < 2; q++) { float ow = w * (q == 0 ? 1.12f : 0.62f), dz = 0.05f + q * 0.10f; int b = f.Count; for (int j = 0; j <= nv; j++) for (int e = 0; e < 2; e++) { float v = (float)j / nv, y = -L * v, sw = ow * (0.92f + 0.10f * v), al = (q == 0 ? 0.80f : 0.78f) * (hit ? 1 : Mathf.Clamp01((1 - v) * 2.2f)); K(f, 0, 0, s + q * 0.31f, new Color(q == 0 ? 0.85f : 1, q == 0 ? 0.9f : 1, 1, al)); f.Point(new Vector3((e * 2 - 1) * sw, y, dz + go * Mathf.Sqrt(v)), new Vector2(e, o.y + y)); } for (int j = 0; j < nv; j++) { int p = b + j * 2; f.Quad(p, p + 1, p + 3, p + 2); } }
            f.at = at; if (hit) { var d = C(deg, go + 0.3f, 0); pools.Add(new Vector4(o.x + d.x, o.y - L + 0.1f, o.z + d.z, w)); }
        }

        // ---- 登り道 ----
        void Michi(int a)
        {
            var k = new MeshKit(); var f = new MeshKit(); foreach (var q in room.arcs) if (q.a == a) Kaidan(k, f, q); foreach (var s in room.slabs) if (s.a == a && s.kind == 0) Ukiishi(k, f, s); foreach (var q in room.ramps) if (q.a == a) Hashi(k, f, q);
            if (a == 2) Kidou(k); Tsurushi(k, a); if (k.Count > 0) Put("Michi", k.Build("michi", true), stone); if (f.Count > 0) Fine(a, Put("Hana", f.Build("hana", true), leaf));
        }
        /// <summary>壁にそって登る、大きな段</summary>
        void Kaidan(MeshKit k, MeshKit f, Room.Arc q)
        {
            int n = Mathf.Max(8, Mathf.RoundToInt((q.y1 - q.y0) / 0.165f)); float da = (q.a1 - q.a0) / n, dy = (q.y1 - q.y0) / n, ro = q.r1; for (int i = 0; i < n; i++)
            {
                float a0 = q.a0 + da * i, a1 = a0 + da, y = q.y0 + dy * (i + 0.5f), ri = Core(y) - 0.3f, h = Mathx.Hash(i, (int)q.y0, 17); K(k, 1, 0, h * 0.13f, Mix(STONE, PALE, 0.15f + 0.35f * h)); float[] R = { ri, ro - 0.46f }; int o = k.Count; for (int e = 0; e < 2; e++) { k.Point(C(a0, R[e], y), new Vector2(R[e], i * 0.52f + 0.01f)); k.Point(C(a1, R[e], y), new Vector2(R[e], i * 0.52f + 0.51f)); } k.Quad(o, o + 1, o + 3, o + 2);
                K(k, 0, 0, h, DARK); o = k.Count; k.Point(C(a0, ri, y - dy), P(ri, 0)); k.Point(C(a0, ro - 0.46f, y - dy), P(ro, 0)); k.Point(C(a0, ro - 0.46f, y), P(ro, dy)); k.Point(C(a0, ri, y), P(ri, dy)); k.Quad(o, o + 3, o + 2, o + 1);
            }
            // 外のふち：なめらかな石の帯。光の筋が、登る向きを教える
            int m = Mathf.Max(6, Mathf.RoundToInt((q.a1 - q.a0) / 3)); Vector2[] pf = { P(-0.48f, -0.10f), P(-0.46f, 0.10f), P(-0.06f, 0.13f), P(0.06f, 0.02f), P(0.06f, -0.14f), P(0.02f, -0.15f), P(0.02f, -0.21f), P(0.06f, -0.22f), P(0.05f, -0.46f), P(-0.16f, -0.62f), P(-0.30f, -1.25f) }; for (int e = 0; e < pf.Length; e++)
            {   // 上のならび pf のあと、下がわは壁の方へ深く
                bool last = e == pf.Length - 1; bool glow = e == 5; K(k, e > 7 ? 1 : 0, glow ? 1.35f : 0, glow ? 0.10f : 0.4f, glow ? STONE : e < 5 ? PALE : e < 8 ? STONE : Mix(DARK, STONE, 0.4f)); int o = k.Count; for (int i = 0; i <= m; i++) { float u = (float)i / m, a = Mathf.Lerp(q.a0, q.a1, u), y = Mathf.Lerp(q.y0, q.y1, u); var A = pf[e]; k.Point(C(a, ro + A.x, y + A.y), new Vector2(a * 0.24f, y + A.y)); if (last) { float ri = Core(y - 2.6f) - 0.2f; k.Point(C(a, ri, y - 3.0f), new Vector2(a * 0.24f, y - 4)); } else { var B = pf[e + 1]; k.Point(C(a, ro + B.x, y + B.y), new Vector2(a * 0.24f, y + B.y)); } } for (int i = 0; i < m; i++) { int p = o + i * 2; k.Quad(p, p + 2, p + 3, p + 1); }
            }
            // はしの面と、灯
            for (int e = 0; e < 2; e++) { float a = e == 0 ? q.a0 : q.a1, y = e == 0 ? q.y0 : q.y1, ri = Core(y - 2.6f) - 0.2f; K(k, 1, 0, 0.3f, Mix(DARK, STONE, 0.5f)); int o = k.Count; k.Point(C(a, ri, y + 0.02f), P(ri, 0)); k.Point(C(a, ro + 0.03f, y + 0.02f), P(ro, 0)); k.Point(C(a, ro - 0.3f, y - 1.25f), P(ro, -1.25f)); k.Point(C(a, ri, y - 3), P(ri, -3)); if (e == 0) k.Quad(o, o + 1, o + 2, o + 3); else k.Quad(o, o + 3, o + 2, o + 1); }
            int L = Mathf.Max(2, Mathf.RoundToInt((q.a1 - q.a0) / 9)); for (int i = 0; i <= L; i++) { float u = (float)i / L, a = Mathf.Lerp(q.a0 + 0.6f, q.a1 - 0.6f, u), y = Mathf.Lerp(q.y0, q.y1, u); k.at = Wall(a, ro + 0.20f, y - 0.35f); K(k, 0, 0, 0.4f, PALE); Box(k, new Vector3(0, 0, -0.10f), new Vector3(0.19f, 0.10f, 0.30f), 0.03f, true); bool big = i == 0 || i == L; Lamp(k, Vector3.up * 0.08f, big ? 1.35f : 0.80f, big ? 1.35f : 0.95f, (i * 0.37f) % 1); k.at = Matrix4x4.identity; }
            // 壁ぎわに、花と、下へたれるつる
            for (int i = 0; i < (q.a1 - q.a0) / 5; i++) { float u = Mathx.Hash(i, (int)q.a0, 3), a = Mathf.Lerp(q.a0 + 1, q.a1 - 1, u), y = Mathf.Lerp(q.y0, q.y1, u); if (Mathx.Hash(i, (int)q.a0, 4) < 0.55f) Bush(f, C(a, Core(y) + 0.45f, y), 0.42f + 0.2f * u, 40); if (i % 2 == 0) Vine(f, C(a, ro - 0.05f, y - 0.35f), C(a, 1, 0), 1.0f + 2.2f * Mathx.Hash(i, 2, 5), 0.6f); }
        }
        /// <summary>浮き石：貝の底のような、丸い石。壁に近い物は、うでで支える</summary>
        void Ukiishi(MeshKit k, MeshKit f, Room.Slab s)
        {
            var o = Hero.U(s.p0); float r = s.r, d = 0.75f + r * 0.62f, sd = Mathx.Hash(s.id, 1, 5), deg = Room.Deg(s.p0); K(k, 3, 0, sd, SHELL); int N = 26; Lathe(k, o, new[] { P(0.04f, -d), P(r * 0.30f, -d * 0.86f), P(r * 0.62f, -d * 0.56f), P(r * 0.90f, -0.44f) }, N); K(k, 1, 0, sd, STONE); Lathe(k, o, new[] { P(r * 0.93f, -0.44f), P(r * 0.98f, -0.40f), P(r * 1.0f, -0.17f) }, N); K(k, 0, 1.2f, 0.12f, STONE); Lathe(k, o, new[] { P(r * 0.985f, -0.17f), P(r * 0.985f, -0.11f) }, N); K(k, 0, 0, sd, PALE); Lathe(k, o, new[] { P(r * 1.015f, -0.11f), P(r * 1.015f, -0.02f), P(r * 0.99f, 0), P(r * 0.86f, 0) }, N);
            K(k, 1, 0, sd * 0.2f, Mix(STONE, PALE, 0.25f)); Lathe(k, o, new[] { P(r * 0.86f, 0), P(0.01f, 0) }, N); K(k, 0, 0.75f, 0.16f, STONE); Lathe(k, o, new[] { P(r * 0.66f, 0.012f), P(r * 0.63f, 0.012f) }, N);
            float co = Core(o.y - 2.2f), l = new Vector2(o.x, o.z).magnitude; if (l - co - r < 5.5f && o.y > 3) foreach (int e in new[] { -1, 1 }) { K(k, 3, 0, sd, SHELL); float a = e * 7.5f; k.Tube(new[] { C(deg + a * 1.5f, co - 0.4f, o.y - 3.4f), C(deg + a * 1.35f, co + (l - co) * 0.35f, o.y - 2.7f), C(deg + a * 0.9f, co + (l - co) * 0.72f, o.y - 1.55f), C(deg + a * 0.35f, l - r * 0.35f, o.y - 0.66f) }, v => 0.34f - 0.10f * v, 8); }
            if (r > 1.8f) { for (int i = 0; i < 3; i++) { float a = sd * 6 + i * 2.1f; var q = o + new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)) * (r * 0.92f); if (Mathx.Hash(s.id, i, 6) < 0.6f) Bush(f, q, 0.34f, 32); Vine(f, q + new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)) * r * 0.08f - Vector3.up * 0.05f, new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)), 0.8f + 1.6f * Mathx.Hash(s.id, i, 7)); } }
            foreach (var j in room.jets) if (j.on == s) { K(k, 0, 0, 0.3f, PALE); Lathe(k, o, new[] { P(j.r + 0.34f, 0), P(j.r + 0.28f, 0.10f), P(j.r + 0.04f, 0.11f), P(j.r - 0.04f, 0.03f) }, 28); K(k, 0, 0.75f, 0.06f, new Color(0.12f, 0.36f, 0.85f, 0)); Lathe(k, o, new[] { P(j.r - 0.04f, 0.03f), P(0.01f, 0.02f) }, 28); for (int i = 0; i < 6; i++) { k.at = Matrix4x4.TRS(o, Quaternion.Euler(0, i * 60, 0), Vector3.one); Crest(k, new Vector3(0, 0.22f, j.r + 0.36f), 0.20f, 0.05f, 1.1f, 0.3f, 0, 8); } k.at = Matrix4x4.identity; }
        }
        /// <summary>海から塔へ登る、まっすぐな段</summary>
        void Hashi(MeshKit k, MeshKit f, Room.Ramp q)
        {
            var a = Hero.U(q.p); var b = Hero.U(q.q); var d = b - a; float L = new Vector2(d.x, d.z).magnitude, yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; int n = Mathf.RoundToInt(L / 0.95f); k.at = Matrix4x4.TRS(new Vector3(a.x, 0, a.z), Quaternion.Euler(0, yaw, 0), Vector3.one); for (int i = 0; i < n; i++) { float z = (i + 0.5f) * L / n, y = Mathf.Lerp(a.y, b.y, (i + 0.5f) / n), h = Mathx.Hash(i, 5, 90); K(k, 1, 0, h * 0.2f, Mix(STONE, PALE, 0.3f * h)); Box(k, new Vector3((h - 0.5f) * 0.06f, y - 0.30f, z), new Vector3(q.w, 0.30f, L / n * 0.5f - 0.02f), 0.02f); }
            K(k, 1, 0, 0.7f, DARK); Box(k, new Vector3(0, -1.2f, L * 0.5f), new Vector3(q.w - 0.3f, 1.1f, L * 0.5f)); foreach (int e in new[] { -1, 1 }) for (int i = 0; i < 5; i++) { float z = 0.8f + i * (L - 1.6f) / 4, y = Mathf.Lerp(a.y, b.y, z / L); K(k, 1, 0, i * 0.17f, STONE); Box(k, new Vector3(e * (q.w + 0.32f), y - 0.5f, z), new Vector3(0.30f, 0.62f, 0.30f), 0.05f); Lamp(k, new Vector3(e * (q.w + 0.32f), y + 0.10f, z), 0.72f, 1.15f, (i * 0.31f) % 1); } k.at = Matrix4x4.identity;
        }
        /// <summary>運ばれる段の、道すじ</summary>
        void Kidou(MeshKit k) { var P0 = new Vector3[20]; for (int i = 0; i < 20; i++) P0[i] = Hero.U(Room.Lift(i / 19f)) + Vector3.down * 0.95f; K(k, 0, 0.55f, 0.2f, STONE); k.Tube(P0, v => 0.055f, 6); K(k, 3, 0, 0.5f, SHELL); for (int i = 1; i < 19; i += 2) { float deg = Room.Deg(new V3(P0[i].x, 0, P0[i].z)), y = P0[i].y; k.Tube(new[] { C(deg, Core(y - 1) - 0.2f, y - 1.6f), C(deg, 11, y - 1.1f), C(deg, 13.2f, y - 0.05f) }, v => 0.15f - 0.06f * v, 6); } }

        // ---- 場 ----
        void Yuka(Room.Hall h, float seed)
        {
            // 床と、水。池のある場は、池のふちから外へ
            var k = new MeshKit(); var c = Hero.U(h.c); var pc = Hero.U(h.pc); float R = h.R + 0.12f; int nu = 84, nr = 8, o = k.Count; for (int j = 0; j <= nr; j++) for (int i = 0; i <= nu; i++) { float a = i * Mathf.PI * 2 / nu; var d = new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)); var e = pc - c; float b = Vector3.Dot(e, d), far0 = -b + Mathf.Sqrt(b * b - e.sqrMagnitude + R * R), t = h.pool > 0 ? h.pool : 0.01f; var p = pc + d * Mathf.Lerp(t, far0, (float)j / nr); K(k, 2, 0, 0, new Color(0.5f + seed * 0.1f, 0, 0, 0)); k.Point(p, new Vector2(p.x - c.x, p.z - c.z)); } for (int j = 0; j < nr; j++) for (int i = 0; i < nu; i++) { int a = o + j * (nu + 1) + i, d = a + nu + 1; k.Quad(a, d, d + 1, a + 1); }
            Put("Yuka", k.Build("yuka"), stone); var w = new MeshKit(); K(w, 0, 0, 0, Color.white); Lathe(w, c + Vector3.up * 0.03f, new[] { P(h.R + 0.02f, 0), P(h.R * 0.5f, 0), P(0.01f, 0) }, 64); Put("Mizu", w.Build("mizu"), water);
        }
        /// <summary>ふち：低い手すり。切れ目には、大きな灯</summary>
        void Fuchi(MeshKit k, MeshKit f, Room.Hall h, int i0)
        {
            var c = Hero.U(h.c); int n = Mathf.RoundToInt(h.R * 4.2f); float gap(float yaw) { float m = 99; foreach (var g in h.gaps) { var q = g - h.c; m = Mathf.Min(m, Mathf.Abs(Mathf.DeltaAngle(yaw * Mathf.Rad2Deg, Mathf.Atan2(q.x, q.z) * Mathf.Rad2Deg)) * Mathf.Deg2Rad * h.R); } return m; }
            for (int i = 0; i < n; i++) { float a = (i + 0.5f) * Mathf.PI * 2 / n, r = h.R - 0.06f, s = Mathx.Hash(i, i0, 12); var p = c + new Vector3(Mathf.Sin(a) * r, 0, Mathf.Cos(a) * r); if (gap(a) < 2.55f || i0 > 0 && new Vector2(p.x, p.z).magnitude < Core(c.y + 1) - 0.5f) continue; float hw = Mathf.PI * r / n; k.at = Matrix4x4.TRS(p, Quaternion.Euler(0, a * Mathf.Rad2Deg, 0), Vector3.one); K(k, 0, 0, s, PALE); Box(k, new Vector3(0, 0.05f, 0), new Vector3(hw * 1.01f, 0.09f, 0.20f), 0.03f); K(k, 1, 0, s, STONE); Box(k, new Vector3(-hw * 0.5f, 0.28f, 0), new Vector3(0.085f, 0.18f, 0.09f)); Box(k, new Vector3(hw * 0.5f, 0.28f, 0), new Vector3(0.085f, 0.18f, 0.09f)); K(k, 0, 0, s, Mix(STONE, PALE, 0.6f)); Box(k, new Vector3(0, 0.51f, 0), new Vector3(hw * 1.01f, 0.055f, 0.15f), 0.03f, true); K(k, 0, 0.75f, 0.12f, STONE); Box(k, new Vector3(0, 0.445f, 0), new Vector3(hw * 1.01f, 0.012f, 0.10f)); if (s < 0.34f) Bush(f, p + new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)) * -0.35f, 0.34f + 0.25f * s, 40); }
            foreach (var g in h.gaps) { var q = g - h.c; float a = Mathf.Atan2(q.x, q.z); foreach (int e in new[] { -1, 1 }) { float t = a + e * 2.85f / h.R; var p = c + new Vector3(Mathf.Sin(t), 0, Mathf.Cos(t)) * (h.R - 0.10f); if (i0 > 0 && new Vector2(p.x, p.z).magnitude < Core(c.y + 1) + 0.2f) continue; k.at = Matrix4x4.TRS(p, Quaternion.Euler(0, t * Mathf.Rad2Deg, 0), Vector3.one); K(k, 1, 0, 0.3f, STONE); Box(k, new Vector3(0, 0.45f, 0), new Vector3(0.32f, 0.55f, 0.32f), 0.05f); K(k, 0, 0, 0.3f, PALE); Box(k, new Vector3(0, 1.03f, 0), new Vector3(0.40f, 0.07f, 0.40f), 0.04f, true); Lamp(k, Vector3.up * 1.08f, 0.55f, 1.9f, 0.1f); } } k.at = Matrix4x4.identity;
        }
        /// <summary>柱と、柱をつなぐアーチ</summary>
        void Hashira(MeshKit k, MeshKit b, MeshKit f, int a)
        {
            int before = -1; for (int i = 0; i < room.pillars.Count; i++)
            {
                var q = room.pillars[i]; if (q.a != a) continue; var c = Hero.U(room.halls[a].c); var o = new Vector3(q.x, q.y, q.z); float s = Mathx.Hash(i, 2, 9), yaw = Mathf.Atan2(q.x - c.x, q.z - c.z) * Mathf.Rad2Deg; bool whole = q.h > 5; b.at = Matrix4x4.TRS(o, Quaternion.Euler(0, yaw, 0), Vector3.one); K(b, 1, 0, s, DARK); Box(b, new Vector3(0, 0.10f, 0), new Vector3(0.92f, 0.22f, 0.92f), 0.06f); K(b, 0, 0, s, STONE); Box(b, new Vector3(0, 0.42f, 0), new Vector3(0.78f, 0.12f, 0.78f), 0.05f);
                float r = q.r, H = q.h; K(k, 1, 0, s, STONE); if (whole) Lathe(k, o, new[] { P(r * 1.02f, 0.5f), P(r * 0.96f, 2.2f), P(r * 0.88f, H - 0.9f) }, 20); else Lathe(k, o, new[] { P(r * 1.02f, 0.5f), P(r * 0.98f, H * 0.6f), P(r * 0.94f, H), P(0.01f, H * 0.93f) }, 20, 0.42f, s * 9);
                for (int j = 0; j < 3; j++) { float t = yaw * Mathf.Deg2Rad + (j - 1) * 1.1f + Mathx.Hash(i, j, 50) * 0.7f; if (Mathx.Hash(i, j, 52) < 0.75f) Bush(f, o + new Vector3(Mathf.Sin(t) * 0.95f, 0.05f, Mathf.Cos(t) * 0.95f), 0.38f + 0.2f * Mathx.Hash(i, j, 51), 42); }
                if (!whole) { before = -1; continue; } foreach (var y in new[] { 1.55f, H - 1.35f }) { K(k, 0, 0.0f, s, PALE); Lathe(k, o, new[] { P(r * 0.92f, y - 0.16f), P(r * 1.10f, y - 0.12f), P(r * 1.10f, y - 0.025f) }, 20); K(k, 0, 1.15f, 0.15f, STONE); Lathe(k, o, new[] { P(r * 1.06f, y - 0.025f), P(r * 1.06f, y + 0.025f) }, 20); K(k, 0, 0, s, PALE); Lathe(k, o, new[] { P(r * 1.10f, y + 0.025f), P(r * 1.10f, y + 0.12f), P(r * 0.88f, y + 0.18f) }, 20); }
                K(k, 0, 0, s, STONE); Lathe(k, o, new[] { P(r * 0.88f, H - 0.95f), P(r * 1.02f, H - 0.72f), P(r * 1.38f, H - 0.42f) }, 20); K(b, 0, 0, s, PALE); Box(b, new Vector3(0, H - 0.24f, 0), new Vector3(0.96f, 0.18f, 0.96f), 0, true); K(b, 1, 0, s, STONE); Box(b, new Vector3(0, H + 0.12f, 0), new Vector3(0.80f, 0.20f, 0.80f), 0.06f); Crest(b, new Vector3(0, H + 0.98f, 0), 0.62f, 0.13f, 0.75f, s, 0, 14);
                if (a > 0 && before >= 0) { var p = room.pillars[before]; var o0 = new Vector3(p.x, p.y, p.z); float l = (o - o0).magnitude; if (l < 7.6f) Arch(b, f, o0 + Vector3.up * (p.h - 0.10f), o + Vector3.up * (H - 0.10f), l, s); } before = i;
            }
            b.at = Matrix4x4.identity;
        }
        /// <summary>二本の柱のあいだの、細いアーチ。まん中に、三日月が下がる</summary>
        void Arch(MeshKit k, MeshKit f, Vector3 a, Vector3 b, float l, float s)
        {
            var mid = (a + b) * 0.5f; var x = (b - a).normalized; var z = Vector3.Cross(x, Vector3.up); k.at = Matrix4x4.TRS(mid, Quaternion.LookRotation(z, Vector3.up), Vector3.one); float w = l * 0.5f, up = 1.7f; int n = 16; float Y(float t) { return Mathf.Sin(t) * up; } for (int L = 0; L < 5; L++) { bool glow = L == 4; K(k, L < 2 ? 1 : 0, glow ? 0.9f : 0, s, glow ? STONE : L < 2 ? STONE : PALE); int o = k.Count; for (int i = 0; i <= n; i++) { float t = Mathf.PI * (1 - (float)i / n), c = Mathf.Cos(t), r1 = w, y1 = Y(t), y2 = Y(t) + 0.42f; float zz = 0.30f; Vector3 p, q; switch (L) { case 0: p = new Vector3(c * r1, y1, -zz); q = new Vector3(c * r1, y2, -zz); break; case 1: p = new Vector3(c * r1, y2, zz); q = new Vector3(c * r1, y1, zz); break; case 2: p = new Vector3(c * r1, y1, zz); q = new Vector3(c * r1, y1, -zz); break; case 3: p = new Vector3(c * r1, y2, -zz - 0.08f); q = new Vector3(c * r1, y2, zz + 0.08f); break; default: p = new Vector3(c * r1, y1 + 0.10f, -zz - 0.02f); q = new Vector3(c * r1, y1 + 0.15f, -zz - 0.02f); break; } k.Point(p, new Vector2(c * r1, p.y)); k.Point(q, new Vector2(c * r1, q.y + (L > 1 ? q.z : 0))); } for (int i = 0; i < n; i++) { int p = o + i * 2; k.Quad(p, p + 1, p + 3, p + 2); } }
            Crest(k, new Vector3(0, up - 0.72f, 0), 0.48f, 0.07f, 1.35f, s, 0, 12); K(k, 0, 0, s, PALE); Box(k, new Vector3(0, up - 0.16f, 0), new Vector3(0.03f, 0.18f, 0.03f)); k.at = Matrix4x4.identity; for (int e = -1; e <= 1; e += 2) if (Mathx.Hash((int)(mid.x * 7), e + 2, 41) < 0.7f) Vine(f, mid + x * (e * w * 0.62f) + Vector3.up * (Y(Mathf.Acos(0.62f)) + 0.2f) + z * 0.34f, z, 1.2f + 1.5f * Mathx.Hash((int)(mid.z * 7), e + 2, 42));
        }
        /// <summary>二〜五の層の場：貝の皿</summary>
        void Ba(int i)
        {
            var h = room.halls[i]; var c = Hero.U(h.c); Yuka(h, i * 0.2f); var k = new MeshKit(); var f = new MeshKit(); Fuchi(k, f, h, i); Shikake0(k, i); Tsukimon(k, i); Put("Fuchi", k.Build("fuchi", true), stone);
            // 裏：貝がらのように、うねをつけて、塔の壁へすぼむ
            var u = new MeshKit(); var ap = C(h.dir, Core(c.y - 9.5f) - 1.2f, c.y - 9.5f); K(u, 0, 0, 0.3f, PALE); float R = h.R; Lathe(u, c, new[] { P(R - 0.30f, -0.72f), P(R + 0.02f, -0.58f), P(R + 0.16f, -0.40f), P(R + 0.16f, -0.24f) }, 96); K(u, 0, 1.15f, 0.12f, STONE); Lathe(u, c, new[] { P(R + 0.10f, -0.24f), P(R + 0.10f, -0.17f) }, 96); K(u, 0, 0, 0.6f, PALE); Lathe(u, c, new[] { P(R + 0.18f, -0.17f), P(R + 0.18f, -0.02f), P(R + 0.10f, 0.01f), P(R - 0.3f, 0.012f) }, 96);
            int nu = 96, nv = 12, o = u.Count; for (int j = 0; j <= nv; j++) for (int q = 0; q <= nu; q++) { float v = (float)j / nv, a = q * Mathf.PI * 2 / nu, e = Mathf.Pow(v, 1.35f), rr = Mathf.Lerp(R - 0.35f, 2.6f, e) * (1 + 0.028f * Mathf.Cos(a * 24) * Mathf.Min(1, v * 5)); var m = Vector3.Lerp(c, new Vector3(ap.x, c.y, ap.z), Mathf.Pow(v, 1.6f)); float y = c.y - 0.66f - 8.8f * (1 - Mathf.Pow(1 - v, 2.1f)) * 0.96f; K(u, 3, 0, 0.2f + 0.13f * i, Mix(SHELL, DARK, 0.25f + 0.35f * v)); u.Point(m + new Vector3(Mathf.Sin(a) * rr, y - c.y, Mathf.Cos(a) * rr), new Vector2(a * 9, v * 12)); } for (int j = 0; j < nv; j++) for (int q = 0; q < nu; q++) { int a = o + j * (nu + 1) + q, d = a + nu + 1; u.Quad(a, d, d + 1, a + 1); }
            if (h.pool > 0) { var pc = Hero.U(h.pc); float r = h.pool; K(u, 1, 0, 0.3f, Mix(DARK, STONE, 0.4f)); Lathe(u, pc, new[] { P(r + 0.02f, 0.0f), P(r - 0.05f, -0.9f) }, 56); K(u, 0, 0, 0, new Color(0.05f, 0.13f, 0.38f, 0)); Lathe(u, pc, new[] { P(r - 0.05f, -0.9f), P(r * 0.86f, -2.0f), P(r * 0.5f, -2.9f), P(0.01f, -3.0f) }, 56); K(u, 0, 0, 0.4f, PALE); Lathe(u, pc, new[] { P(r + 0.42f, 0.0f), P(r + 0.38f, 0.10f), P(r + 0.05f, 0.11f), P(r - 0.02f, 0.0f) }, 56); K(u, 0, 1.0f, 0.1f, STONE); Lathe(u, pc, new[] { P(r + 0.46f, 0.012f), P(r + 0.42f, 0.012f) }, 56); }
            Put("Ura", u.Build("ura"), stone); var p = new MeshKit(); var b = new MeshKit(); Hashira(p, b, f, i); Put("Pillars", p.Build("pillars"), stone); Put("Plinths", b.Build("plinths", true), stone);
            // 外のふちから、たれる花と、落ちる水
            var w = new MeshKit(); for (int j = 0; j < 22; j++) { float a = h.dir + Mathf.Lerp(-128, 128, (j + 0.5f * Mathx.Hash(j, i, 61)) / 22); var d = C(a, 1, 0); var q = c + d * (R + 0.16f); if (new Vector2(q.x, q.z).magnitude < 17) continue; if (j % 7 == 3) { K(p, 0, 0, 0, PALE); Otosu(w, q + Vector3.down * 0.10f + d * 0.05f, a, 0.75f + 0.5f * Mathx.Hash(j, i, 62), Mathf.Min(c.y - 0.2f, 34), 0.9f, c.y < 34); } else if (Mathx.Hash(j, i, 63) < 0.75f) Vine(f, q + Vector3.down * 0.05f, d, 1.4f + 3.2f * Mathx.Hash(j, i, 64), 0.8f); }
            Put("Falls", w.Build("falls", true), falls); Fine(i, Put("Flowers", f.Build("flowers", true), leaf));
        }
        /// <summary>場の奥の壁に、満ちていく月。層を登るほど、まるくなる</summary>
        void Tsukimon(MeshKit k, int i)
        {
            var h = room.halls[i]; float y = h.c.y + 5.4f, r = 2.7f, wall = Core(y); k.at = Wall(h.dir, wall + 0.05f, y); float Z(float x) { return -x * x / (2 * wall); } int n = 48; for (int L = 0; L < 4; L++) { float a0 = L == 0 ? r + 0.62f : L == 1 ? r + 0.30f : L == 2 ? r + 0.08f : r, a1 = L == 0 ? r + 0.30f : L == 1 ? r + 0.08f : L == 2 ? r : 0.01f, z0 = L == 0 ? 0.0f : L == 1 ? 0.42f : L == 2 ? 0.36f : 0.14f, z1 = L == 0 ? 0.42f : L == 1 ? 0.42f : L == 2 ? 0.14f : 0.22f; K(k, 0, L == 2 ? 0.9f : 0, 0.15f, L == 3 ? new Color(0.13f, 0.17f, 0.46f, 0) : PALE); int o = k.Count; for (int q = 0; q <= n; q++) { float a = q * Mathf.PI * 2 / n; var d = new Vector2(Mathf.Sin(a), Mathf.Cos(a)); k.Point(new Vector3(d.x * a0, d.y * a0, z0 + Z(d.x * a0)), d * a0); k.Point(new Vector3(d.x * a1, d.y * a1, z1 + Z(d.x * a1)), d * a1); } for (int q = 0; q < n; q++) { int p = o + q * 2; k.Quad(p, p + 1, p + 3, p + 2); } }
            // 満ちた分だけ光る面：i = 1 三日月 2 半月 3 十日あまり 4 満月
            float ph = i == 1 ? 0.62f : i == 2 ? 0.0f : i == 3 ? -0.55f : -1.0f; { K(k, 0, 0.85f, 0.08f, new Color(0.30f, 0.55f, 1.0f, 0)); int o = k.Count, m = 26; float R = r - 0.14f; for (int q = 0; q <= m; q++) { float v = Mathf.Lerp(-1, 1, (float)q / m), hw = Mathf.Sqrt(Mathf.Max(0, 1 - v * v)) * R; float xa = hw, xb = hw * ph; k.Point(new Vector3(xb, v * R, 0.24f + Z(xb)), P(0, v)); k.Point(new Vector3(xa, v * R, 0.24f + Z(xa)), P(1, v)); } for (int q = 0; q < m; q++) { int p = o + q * 2; k.Quad(p, p + 1, p + 3, p + 2); } }
            for (int q = 0; q < 12; q++) { float a = q * 30 * Mathf.Deg2Rad; k.at = Wall(h.dir, wall + 0.05f, y) * Matrix4x4.TRS(new Vector3(Mathf.Sin(a) * (r + 1.1f), Mathf.Cos(a) * (r + 1.1f), Z(Mathf.Sin(a) * (r + 1.1f)) + 0.1f), Quaternion.Euler(0, 0, -q * 30), Vector3.one); K(k, 0, 0, 0.2f, PALE); Box(k, Vector3.zero, new Vector3(0.10f, 0.26f, 0.16f), 0.03f, true); } k.at = Matrix4x4.identity;
        }
        /// <summary>頂：はすの花のように開いた石。月の下の、水鏡</summary>
        void Itadaki()
        {
            var h = room.halls[5]; var c = Hero.U(h.c); Yuka(h, 0.5f); var k = new MeshKit(); var f = new MeshKit(); K(k, 0, 0, 0.5f, PALE); Lathe(k, c, new[] { P(h.R - 0.02f, -0.22f), P(h.R + 0.2f, -0.10f), P(h.R + 0.2f, 0.06f), P(h.R - 0.10f, 0.12f), P(h.R - 0.24f, 0.03f) }, 96); K(k, 0, 1.0f, 0.12f, STONE); Lathe(k, c, new[] { P(h.R - 0.34f, 0.012f), P(h.R - 0.40f, 0.012f) }, 96);
            var g = h.gaps[0] - h.c; float ga = Mathf.Atan2(g.x, g.z) * Mathf.Rad2Deg; for (int ring = 0; ring < 3; ring++) for (int i = 0; i < 18; i++) { float deg = (i + (ring % 2) * 0.5f) * 20 + 8; if (ring == 0 && Mathf.Abs(Mathf.DeltaAngle(deg, ga)) < 13) continue; Hanabira(k, deg, ring); }
            { var s = room.slabs.Find(q => q.kind == 6); var o = Hero.U(s.p); float yaw = Mathf.Atan2(s.s, s.c) * Mathf.Rad2Deg; o.y = c.y; k.at = Matrix4x4.TRS(o, Quaternion.Euler(0, yaw, 0), Vector3.one); K(k, 1, 0, 0.2f, DARK); Box(k, new Vector3(0, 0.12f, 0), new Vector3(s.hx + 0.35f, 0.16f, s.hz + 0.35f), 0.04f); K(k, 1, 0, 0.4f, STONE); Box(k, new Vector3(0, s.thick * 0.5f, 0), new Vector3(s.hx - 0.06f, s.thick * 0.5f, s.hz - 0.06f)); K(k, 0, 1.0f, 0.15f, STONE); Box(k, new Vector3(0, s.thick - 0.13f, 0), new Vector3(s.hx - 0.035f, 0.025f, s.hz - 0.035f)); K(k, 0, 0, 0.3f, PALE); Box(k, new Vector3(0, s.thick - 0.05f, 0), new Vector3(s.hx, 0.05f, s.hz), 0.025f); Crest(k, new Vector3(0, 4.6f, 1.05f), 4.3f, 0.30f, 1.25f, 0.4f, 0, 40); K(k, 1, 0, 0.3f, STONE); Box(k, new Vector3(0, 0.35f, 1.15f), new Vector3(1.5f, 0.5f, 0.42f), 0.1f); Bush(f, k.at.MultiplyPoint3x4(new Vector3(-1.7f, 0.65f, 0.2f)), 0.5f, 60); Bush(f, k.at.MultiplyPoint3x4(new Vector3(1.8f, 0.65f, 0.1f)), 0.45f, 54); k.at = Matrix4x4.identity; }
            for (int i = 0; i < 16; i++) { float a = i * 22.5f + 6 * Mathx.Hash(i, 1, 5); if (Mathf.Abs(Mathf.DeltaAngle(a, ga)) < 16) continue; if (i % 2 == 0) { k.at = Wall(a, h.R - 0.55f, c.y); Lamp(k, Vector3.zero, 0.62f, 1.5f, i / 16f); k.at = Matrix4x4.identity; } else Bush(f, C(a, h.R - 0.6f, c.y), 0.42f, 44); } Put("Itadaki", k.Build("itadaki"), stone); Fine(5, Put("Flowers", f.Build("flowers", true), leaf));
            var w = new MeshKit(); for (int i = 0; i < 9; i++) { float a = i * 40 + 21; if (Mathf.Abs(Mathf.DeltaAngle(a, ga)) < 26) continue; Otosu(w, C(a, h.R + 0.15f, c.y - 0.1f), a, 0.8f + 0.4f * Mathx.Hash(i, 2, 8), 30, 2.4f, false); } Put("Falls", w.Build("falls", true), falls);
        }
        /// <summary>石の花びら。ring 0 上（ふちから外へ反る）1・2 下（がくのように、塔からひらく）</summary>
        void Hanabira(MeshKit k, float deg, int ring)
        {
            float w = ring == 0 ? 2.45f : ring == 1 ? 2.7f : 2.2f; Vector2[] q = ring == 0 ? new[] { P(13.9f, 99.2f), P(16.6f, 99.0f), P(18.3f, 99.9f), P(18.9f, 101.3f) } : ring == 1 ? new[] { P(10.6f, 95.6f), P(14.2f, 95.5f), P(17.0f, 96.6f), P(18.2f, 98.6f) } : new[] { P(7.4f, 91.0f), P(10.4f, 90.6f), P(13.0f, 91.8f), P(14.2f, 94.0f) }; int nu = 8, nv = 12; Vector3 F(float u, float v, float th) { float x = (u - 0.5f) * 2, b = 1 - v, wd = w * Mathf.Pow(Mathf.Max(0, Mathf.Sin(Mathf.PI * Mathf.Clamp(0.22f + 0.78f * v, 0, 1))), 0.62f); var p = q[0] * (b * b * b) + q[1] * (3 * b * b * v) + q[2] * (3 * b * v * v) + q[3] * (v * v * v); float cup = 0.55f * x * x * (0.4f + v); return C(deg, p.x, p.y + cup - th * (1 - x * x * 0.8f) * (1 - v * 0.8f)) + Quaternion.Euler(0, deg, 0) * new Vector3(x * wd, 0, 0); }
            for (int s = 0; s < 2; s++) { int o = k.Count, nj = nv - 1; /* 先の一段は作らない：桜の花びらの、切れこみになる */ for (int j = 0; j <= nj; j++) for (int i = 0; i <= nu; i++) { float u = (float)i / nu, v = (float)j / nv; bool edge = i == 0 || i == nu; K(k, 4, edge ? 0.55f : 0, (deg * 0.013f) % 1, Mix(SHELL, PALE, 0.4f * v)); k.Point(F(u, v, s == 0 ? 0 : 0.45f), new Vector2(u * 3, v * 6)); } for (int j = 0; j < nj; j++) for (int i = 0; i < nu; i++) { int a = o + j * (nu + 1) + i, d = a + nu + 1; if (s == 0) k.Quad(a, d, d + 1, a + 1); else k.Quad(a, a + 1, d + 1, d); } }
        }

        // ---- 渚の庭 ----
        void Nagisa()
        {
            var h = room.halls[0]; var c = Hero.U(h.c); Yuka(h, 0); var r = new MeshKit(); var f = new MeshKit(); Fuchi(r, f, h, 0); Put("Fuchi", r.Build("fuchi", true), stone); var p = new MeshKit(); var b = new MeshKit(); Hashira(p, b, f, 0); Put("Pillars", p.Build("pillars"), stone);
            for (int i = 0; i < room.slabs.Count; i++) { var s = room.slabs[i]; if (s.a != 0 || s.kind != 5) continue; Ishidai(b, f, s, i); } Put("Plinths", b.Build("plinths", true), stone);
            // まわりをかこむ、水の落ちるアーチ。塔の側は、開いている
            var k = new MeshKit(); var w0 = new MeshKit(); int n = 14; for (int i = 0; i < n; i++)
            {
                float deg = i * 360f / n, off = Mathf.Abs(Mathf.DeltaAngle(deg, 0)), s = Mathx.Hash(i, 4, 21); if (off < 60) continue; float R = h.R + 7, H = 6.6f + 1.8f * s, a = deg * Mathf.Deg2Rad; k.at = Matrix4x4.TRS(c + new Vector3(Mathf.Sin(a) * R, -0.6f, Mathf.Cos(a) * R), Quaternion.Euler(0, deg, 0), Vector3.one); float hw = R * Mathf.Sin(Mathf.PI / n) + 0.25f, w = 2.75f, sp = H * 0.44f, dz = 0.95f; bool broken = off < 85 || s < 0.35f; float sg = Mathf.DeltaAngle(deg, 0);
                K(k, 1, 0, s, STONE); float pw = (hw - w) * 0.5f; foreach (int e in new[] { -1, 1 }) { float top = broken && e * sg < 0 ? sp + 0.8f : H; Box(k, new Vector3(e * (w + pw), top * 0.5f, 0), new Vector3(pw, top * 0.5f, dz)); K(k, 0, 0, s, PALE); Box(k, new Vector3(e * (w + pw), sp - 0.12f, 0), new Vector3(pw + 0.12f, 0.16f, dz + 0.10f)); K(k, 1, 0, s, DARK); Box(k, new Vector3(e * (w + pw), 0.5f, 0), new Vector3(pw + 0.14f, 0.55f, dz + 0.14f), 0.05f); K(k, 1, 0, s, STONE); }
                int m = 20, from = 0, upto = m; if (broken) { if (sg < 0) upto = (int)(m * (0.34f + 0.3f * s)); else from = (int)(m * (0.36f + 0.3f * s)); } float Arc(float t, float q) { return sp + Mathf.Sin(t) * q; } for (int side = 0; side < 3; side++) { int o = k.Count; for (int j = from; j <= upto; j++) { float t = Mathf.PI * (1 - (float)j / m), x = Mathf.Cos(t) * w, y = Arc(t, w), up = Mathf.Max(y + 0.1f, H - (broken ? 1.6f * Mathx.Hash(j, i, 3) + 1.2f * (j == from || j == upto ? 1 : 0) : 0)); Vector3 A, B; if (side == 0) { A = new Vector3(x, y, -dz); B = new Vector3(x, up, -dz); } else if (side == 1) { A = new Vector3(x, up, dz); B = new Vector3(x, y, dz); } else { A = new Vector3(x, y, dz); B = new Vector3(x, y, -dz); } k.Point(A, new Vector2(x, side == 2 ? t : A.y)); k.Point(B, new Vector2(x, side == 2 ? t + 1.9f : B.y)); } for (int j = 0; j < upto - from; j++) { int q = o + j * 2; k.Quad(q, q + 1, q + 3, q + 2); } }
                for (int j = from; j < upto; j++) { float t0 = Mathf.PI * (1 - (float)j / m), t1 = Mathf.PI * (1 - (j + 0.86f) / m); K(k, 0, 0, s, PALE); int o = k.Count; foreach (float t in new[] { t0, t1 }) foreach (float q in new[] { w, w + 0.46f }) k.Point(new Vector3(Mathf.Cos(t) * q, Arc(t, q), -dz - 0.10f), new Vector2(q, t)); k.Quad(o, o + 1, o + 3, o + 2); }
                if (!broken) { K(k, 0, 0, s, PALE); Box(k, new Vector3(0, H + 0.06f, 0), new Vector3(hw, 0.20f, dz + 0.22f), 0.04f); K(k, 0, 0.8f, 0.1f, STONE); Box(k, new Vector3(0, H - 0.22f, 0), new Vector3(hw, 0.03f, dz + 0.03f)); for (int j = 0; j < 4; j++) { float q = Mathx.Hash(i, j, 77); if (q < 0.42f) continue; K(k, 1, 0, q, STONE); Box(k, new Vector3(-hw + (j + 0.5f) * hw * 0.5f, H + 0.52f * q, 0), new Vector3(hw * 0.19f, 0.55f * q, dz * 0.7f), 0.04f); } float x = (s - 0.5f) * 1.2f; var top = k.at.MultiplyPoint3x4(new Vector3(x, Arc(Mathf.Acos(Mathf.Clamp(x / w, -1, 1)), w) + 0.05f, -dz - 0.1f)); Otosu(w0, top, deg + 180, 1.1f + 0.6f * s, top.y - 0.1f, 0.55f, true); }
                for (int j = 0; j < 3; j++) if (!broken) { var q = k.at.MultiplyPoint3x4(new Vector3((j - 1) * 2.6f, H + 0.05f, -dz - 0.2f)); Vine(f, q, C(deg + 180, 1, 0), 1.0f + 2.0f * Mathx.Hash(i, j, 70), 0.7f); }
            }
            // 塔の根もとの岩と、水にしずんだ、くずれ石
            for (int i = 0; i < 46; i++) { bool base0 = i < 26; float a = Mathx.Hash(i, 1, 40) * 6.283f, r1 = base0 ? 10.4f + 5 * Mathx.Hash(i, 2, 40) : h.R + 2.1f + Mathx.Hash(i, 2, 40) * 22, q = base0 ? 0.9f + 2.1f * Mathx.Hash(i, 3, 40) : 0.25f + 0.8f * Mathx.Hash(i, 3, 40); if (base0 && Mathf.Abs(Mathf.DeltaAngle(a * Mathf.Rad2Deg, 180)) < 24 || !base0 && (r1 > h.R + 5.5f && r1 < h.R + 9.5f || Mathf.Abs(Mathf.Sin(a) * r1) < 4.4f)) continue; k.at = Matrix4x4.TRS((base0 ? Vector3.zero : c) + new Vector3(Mathf.Sin(a) * r1, -0.35f, Mathf.Cos(a) * r1), Quaternion.Euler(Mathx.Hash(i, 4, 1) * 30 - 15, Mathx.Hash(i, 5, 1) * 360, Mathx.Hash(i, 6, 1) * 30 - 15), Vector3.one); K(k, 0, 0, q, Mix(DARK, STONE, Mathx.Hash(i, 7, 1))); Box(k, Vector3.up * q * 0.4f, new Vector3(q, q * (base0 ? 0.9f : 0.6f), q * 0.8f), 0.08f + 0.1f * q); }
            // 題の画面の、立つ岩（ずっと沖）
            { var o = TITLE; k.at = Matrix4x4.identity; K(k, 3, 0, 0.3f, Mix(SHELL, DARK, 0.4f)); Lathe(k, o, new[] { P(3.4f, -1.6f), P(2.9f, -0.7f), P(2.3f, -0.12f), P(2.05f, 0) }, 24); K(k, 1, 0, 0.2f, STONE); Lathe(k, o, new[] { P(2.05f, 0), P(0.01f, 0) }, 24); K(k, 0, 0.9f, 0.14f, STONE); Lathe(k, o, new[] { P(1.62f, 0.012f), P(1.57f, 0.012f) }, 32); for (int i = 0; i < 5; i++) { float a = 0.4f + i * 1.25f; if (i != 2) Bush(f, o + new Vector3(Mathf.Sin(a) * 1.75f, -0.02f, Mathf.Cos(a) * 1.75f), 0.40f, 46); } }
            k.at = Matrix4x4.identity; Put("Ruins", k.Build("ruins", true), stone); Put("Falls", w0.Build("falls", true), falls); Fine(0, Put("Flowers", f.Build("flowers", true), leaf));
        }
        /// <summary>題の画面で、ルイが立つ岩</summary>
        public static readonly Vector3 TITLE = new Vector3(-34, 0.55f, -138);
        /// <summary>場に置かれた石の台</summary>
        void Ishidai(MeshKit k, MeshKit f, Room.Slab b, int i)
        {
            float s = Mathx.Hash(i, 8, 3), H = b.thick; var o = new Vector3(b.p.x, b.p.y - H, b.p.z); k.at = Matrix4x4.TRS(o, Quaternion.Euler(0, Mathf.Atan2(b.s, b.c) * Mathf.Rad2Deg, 0), Vector3.one); K(k, 1, 0, s, STONE); Box(k, new Vector3(0, H * 0.5f - 0.12f, 0), new Vector3(b.hx - 0.06f, H * 0.5f, b.hz - 0.06f)); K(k, 0, 1.0f, 0.15f, STONE); Box(k, new Vector3(0, H - 0.13f, 0), new Vector3(b.hx - 0.035f, 0.025f, b.hz - 0.035f)); K(k, 0, 0, s, PALE); Box(k, new Vector3(0, H - 0.055f, 0), new Vector3(b.hx, 0.055f, b.hz), 0.025f); foreach (int e in new[] { -1, 1 }) Bush(f, k.at.MultiplyPoint3x4(new Vector3(e * (b.hx - 0.1f), 0.05f, b.hz * 0.95f * (Mathx.Hash(e + 3, i, 6) > 0.5f ? 1 : -1))), 0.42f, 44); k.at = Matrix4x4.identity;
        }

        // ---- 海と、島の影 ----
        void Umi()
        {
            var k = new MeshKit(); K(k, 0, 0, 0, Color.white); float[] rr = { 0.01f, 12, 30, 70, 180, 520, 1460 }; k.Patch(72, 6, (u, v) => { float a = u * Mathf.PI * 2, r = rr[Mathf.RoundToInt(v * 6)]; return new Vector3(Mathf.Sin(a) * r, 0, Mathf.Cos(a) * r); }); sea = Put("Sea", k.Build("sea"), water); var b = new MeshKit(); K(b, 0, 0, 0, new Color(0.030f, 0.085f, 0.27f, 0)); b.Patch(48, 2, (u, v) => { float a = u * Mathf.PI * 2, r = v < 0.25f ? 0.01f : v < 0.75f ? 60 : 420; return new Vector3(Mathf.Sin(a) * r, 0, Mathf.Cos(a) * r); }); bed = Put("Bed", b.Build("bed"), stone);
        }
        /// <summary>海峡をはさむ、加計呂麻の島なみ。月の下は、開いている</summary>
        void Shima()
        {
            var k = new MeshKit(); for (int L = 0; L < 3; L++) { float R = 1180 - L * 210; Color hi = L == 0 ? new Color(0.115f, 0.265f, 0.62f, 1) : L == 1 ? new Color(0.085f, 0.20f, 0.52f, 1) : new Color(0.055f, 0.135f, 0.41f, 1); int seed = L * 40, n = 220, o = k.Count; for (int j = 0; j <= 3; j++) for (int i = 0; i <= n; i++) { float a = i * 360f / n, dm = Mathf.Abs(Mathf.DeltaAngle(a, 28)), gap = Mathf.Clamp01((dm - (L == 0 ? 20 : L == 1 ? 34 : 60)) / 34); gap = gap * gap * (3 - 2 * gap); var q = C(a, 1, 0); float h = (L == 0 ? 125 : L == 1 ? 86 : 50) * gap * Mathf.Max(0.02f, 0.32f + 1.05f * (Mathx.Fbm(new Vector3(q.x * 4, q.z * 4, seed), 1.1f, 4) * 0.5f + 0.18f)); float v = j / 3f; K(k, 0, 0, L * 0.3f, Color.Lerp(Color.Lerp(hi, new Color(0.10f, 0.25f, 0.62f, 1), 0.55f), hi, v)); k.Point(new Vector3(q.x * (R + v * 40), Mathf.Sin(v * Mathf.PI * 0.5f) * h - 3, q.z * (R + v * 40)), new Vector2(a, v)); } for (int j = 0; j < 3; j++) for (int i = 0; i < n; i++) { int a = o + j * (n + 1) + i, d = a + n + 1; k.Quad(a, d, d + 1, a + 1); } }
            Put("Shima", k.Build("shima"), far);
        }
    }
}
