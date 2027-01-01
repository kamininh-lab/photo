using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Saiten
{
    /// <summary>
    /// 急所の見える姿。鋼の座（金のふち、分度器の目盛り）は骨に付けておき、鋲・しぼりの羽根・紅い月は毎コマ Komono で置く。
    /// 閉じている時は、羽根のすき間から紅い光がもれる。円がかけると、羽根が花のようにひらき、紅い月が出る
    /// </summary>
    public sealed class KyushoView
    {
        public const float TSUKI = 1.02f; const int HANE = 6; readonly Sekai w; readonly Komono km; readonly int byo, byoHikari, hane, tsuki, wa; readonly Dictionary<Kyusho, GameObject> za = new Dictionary<Kyusho, GameObject>(); readonly Material mat; readonly KyoView kv; readonly Material matN;
        /// <summary>はがれて飛んでいく羽根</summary>
        struct Tobu { public Vector3 p, v, ax; public Quaternion q; public float t, rot; } readonly List<Tobu> tobu = new List<Tobu>(); readonly HashSet<Kyusho> kowareta = new HashSet<Kyusho>();
        static Kata K(Action<Kata> g, float soft = 38) { var k = new Kata(); g(k); k.Finish(soft); return k; } static V3 P(float g, float r, float z) { return new V3(MathF.Sin(g) * r, MathF.Cos(g) * r, z); }
        static void Iro(Kata k, C4 c, float kind, float seed = 0.4f, float hikari = 0) { k.color = c; k.kind = new V3(kind, hikari, seed); k.edge = 9; }
        public KyushoView(Sekai w, KyoView kv, KikanView ki, Komono km)
        {
            this.w = w; this.km = km; this.kv = kv; mat = kv.mat; matN = ki == null ? mat : ki.mat; byo = km.Oboeru(K(Byou)); byoHikari = km.Oboeru(K(k => Enban(k, 0.135f, -0.252f, 8, new C4(1, 1, 1), 4, 1))); hane = km.Oboeru(K(Hane)); tsuki = km.Oboeru(K(Tsuki, 80)); wa = km.Oboeru(K(k => { Iro(k, new C4(1, 1, 1), 4, 0, 1); var q = new V3[25]; for (int i = 0; i < 25; i++) q[i] = P(i / 24f * Mt.TAU, 0.40f, -0.06f); k.Tube(q, x => 0.028f, 5, 1, false); }));
            foreach (var q in w.kyu) { bool naka = q.id == "kikan"; float R = q.zaR > 0 ? q.zaR : q.za ? q.R + 0.5f : 1.6f; bool usui = !q.za || naka; var o = new GameObject("急所の座_" + q.id); if (naka) { if (ki != null) o.transform.SetParent(ki.root.transform, false); o.transform.position = KyoView.U(q.l); } else { o.transform.SetParent(kv.hone[q.bone], false); o.transform.localPosition = KyoView.U(q.l); } o.transform.localRotation = Quaternion.LookRotation(KyoView.U(-q.n), KyoView.U(q.W)); bool kuruma = naka; o.AddComponent<MeshFilter>().sharedMesh = KyoView.Men(K(k => Za(k, R, usui ? 0.55f : 1.05f, q.za && !kuruma)), o.name); var m = o.AddComponent<MeshRenderer>(); m.sharedMaterial = naka ? matN : mat; m.shadowCastingMode = ShadowCastingMode.Off; m.receiveShadows = false; m.lightProbeUsage = LightProbeUsage.Off; m.reflectionProbeUsage = ReflectionProbeUsage.Off; za[q] = o; }
        }

        // ---------- 形（座の面が z = 0、外が -z、上が +y、右が +x） ----------
        /// <summary>座：段のついた円盤。外のふちは金、内がわに分度器の目盛り、まん中に丸い口</summary>
        static void Za(Kata k, float R, float fukasa, bool meMori)
        {
            const int N = 40; void Rin(float r0, float z0, float r1, float z1) { int b = k.p.Count, f = k.t.Count; for (int i = 0; i <= N; i++) { float g = i / (float)N * Mt.TAU; var e = k.edge; k.Point(P(g, r0, z0), g * r0, 0); k.Point(P(g, r1, z1), g * r1, MathF.Abs(r1 - r0) + MathF.Abs(z1 - z0)); } for (int i = 0; i < N; i++) k.Quad(b + i * 2, b + i * 2 + 1, b + i * 2 + 3, b + i * 2 + 2); var a0 = k.p[k.t[f]]; var n = V3.Cross(k.p[k.t[f + 1]] - a0, k.p[k.t[f + 2]] - a0); var mid = (k.p[b] + k.p[b + 1]) * 0.5f; var soto = r0 == r1 ? new V3(mid.x, mid.y, 0) : new V3(0, 0, -1); if (V3.Dot(n, soto) < 0) k.Turn(f); }
            Iro(k, Kyohei.Hagane2, 0, 0.35f, 0.35f); Rin(R + 0.10f, fukasa, R + 0.10f, 0.02f); Iro(k, Kyohei.Kane, 9, 0.5f); Rin(R + 0.10f, 0.02f, R + 0.02f, -0.09f); Rin(R + 0.02f, -0.09f, R - 0.12f, -0.09f); Rin(R - 0.12f, -0.09f, R - 0.17f, 0.0f);
            float naka = TSUKI + 0.32f; Iro(k, Kyohei.Hagane, 0, 0.62f, 0.5f); k.edge = 0.5f; Rin(R - 0.17f, 0.0f, naka, 0.0f); k.edge = 9; Iro(k, Kyohei.Fuchi, 2, 0.5f); Rin(naka, 0.0f, naka - 0.04f, -0.13f); Rin(naka - 0.04f, -0.13f, TSUKI + 0.12f, -0.13f); Iro(k, Kyohei.Naka, 1, 0.2f); Rin(TSUKI + 0.12f, -0.13f, TSUKI + 0.10f, 0.42f); Iro(k, new C4(0.10f, 0.02f, 0.05f), 1, 0.2f); Rin(TSUKI + 0.10f, 0.42f, 0.02f, 0.42f);
            if (!meMori && R < 2) return; Iro(k, Kyohei.Fuchi, 2, 0.7f); float r2 = R - 0.24f; int M = 36; for (int i = 0; i < M; i++) { bool dai = i % 9 == 0, chu = i % 3 == 0; float g = i / (float)M * Mt.TAU, L = dai ? 0.34f : chu ? 0.24f : 0.13f, h = dai ? 0.040f : 0.022f; if (r2 - L < naka + 0.05f) L = MathF.Max(0.06f, r2 - naka - 0.05f); var c = P(g, r2 - L * 0.5f, -0.012f); k.Box(c, new V3(h, L * 0.5f, 0.016f), Q4.Rol(-g)); }
        }
        static void Enban(Kata k, float r, float z, int n, C4 c, float kind, float hikari) { Iro(k, c, kind, 0, hikari); int f = k.t.Count, o = k.Point(new V3(0, 0, z), 0, 0), b = k.p.Count; for (int i = 0; i <= n; i++) k.Point(P(i / (float)n * Mt.TAU, r, z), 0.1f, 0); for (int i = 0; i < n; i++) k.Tri(o, b + i, b + i + 1); var a0 = k.p[k.t[f]]; if (V3.Cross(k.p[k.t[f + 1]] - a0, k.p[k.t[f + 2]] - a0).z > 0) k.Turn(f); }
        /// <summary>鋲：金の輪と、六角の頭</summary>
        static void Byou(Kata k)
        {
            Iro(k, Kyohei.Kane, 9, 0.4f); var q = new V3[21]; for (int i = 0; i < 21; i++) q[i] = P(i / 20f * Mt.TAU, 0.315f, -0.03f); k.Tube(q, x => 0.062f, 6, 1, false); Iro(k, new C4(0.60f, 0.56f, 0.66f), 2, 0.5f); int f = k.t.Count, b = k.p.Count; for (int i = 0; i < 6; i++) { float g = (i + 0.5f) / 6f * Mt.TAU; k.Point(P(g, 0.255f, 0.05f), 0, 0); k.Point(P(g, 0.245f, -0.19f), 0, 0.2f); k.Point(P(g, 0.185f, -0.24f), 0, 0.3f); } for (int i = 0; i < 6; i++) { int a = b + i * 3, c = b + (i + 1) % 6 * 3; k.Quad(a, a + 1, c + 1, c); k.Quad(a + 1, a + 2, c + 2, c + 1); } int o = k.Point(new V3(0, 0, -0.24f), 0, 0.4f); for (int i = 0; i < 6; i++) k.Tri(b + i * 3 + 2, o, b + (i + 1) % 6 * 3 + 2); k.Outward(f, V3.zero);
        }
        /// <summary>しぼりの羽根 1 枚。根もとは口のふち、先はまん中。ふちは、うずを巻くように曲がっている</summary>
        static void Hane(Kata k)
        {
            const float r1 = TSUKI + 0.13f, HI = Mt.TAU / HANE / 2; int NU = 6, NV = 7; V3 At(float u, float v, float z) { float r = 0.03f + (r1 - 0.03f) * v, g = u * (HI - 0.018f / MathF.Max(r, 0.1f)) + 0.62f * (1 - v); return P(g, r, z - 0.035f * (1 - v) * (1 - u * u)); }
            Iro(k, new C4(0.30f, 0.25f, 0.36f), 0, 0.7f, 0); int f = k.t.Count, b = k.p.Count; for (int j = 0; j <= NV; j++) for (int i = 0; i <= NU; i++) { float u = i / (float)NU * 2 - 1, v = j / (float)NV, r = 0.03f + r1 * v; k.edge = MathF.Min((1 - MathF.Abs(u)) * HI * r, (1 - v) * r1) * 2.2f; k.Point(At(u, v, -0.045f), u * r, v * r1); } k.edge = 9; for (int j = 0; j < NV; j++) for (int i = 0; i < NU; i++) { int a = b + j * (NU + 1) + i; k.Quad(a, a + NU + 1, a + NU + 2, a + 1); } { var a0 = k.p[k.t[f + 6]]; if (V3.Cross(k.p[k.t[f + 7]] - a0, k.p[k.t[f + 8]] - a0).z > 0) k.Turn(f); }
            // へりの厚み
            Iro(k, Kyohei.Fuchi, 2, 0.5f); void Heri(Func<float, V3> t, Func<float, V3> s, int n, V3 uchi) { int f2 = k.t.Count, b2 = k.p.Count; for (int i = 0; i <= n; i++) { k.Point(t(i / (float)n), i * 0.1f, 0); k.Point(s(i / (float)n), i * 0.1f, 0.06f); } for (int i = 0; i < n; i++) k.Quad(b2 + i * 2, b2 + i * 2 + 1, b2 + i * 2 + 3, b2 + i * 2 + 2); k.Outward(f2, uchi); }
            var mid = P(0.2f, r1 * 0.6f, -0.02f); Heri(x => At(-1, x, -0.045f), x => At(-1, x, 0.015f), 6, mid); Heri(x => At(1, x, -0.045f), x => At(1, x, 0.015f), 6, mid); Heri(x => At(x * 2 - 1, 1, -0.045f), x => At(x * 2 - 1, 1, 0.015f), 5, mid);
        }
        static void Tsuki(Kata k) { Iro(k, new C4(1, 0.2f, 0.45f), 10, 0, 1); int f = k.t.Count; k.Patch(20, 6, (u, v) => { float g = u * Mt.TAU, e = v * Mt.PI / 2; return new V3(MathF.Sin(g) * MathF.Cos(e) * TSUKI, MathF.Cos(g) * MathF.Cos(e) * TSUKI, 0.30f - MathF.Sin(e) * 0.36f); }, new V3(0, 0, 3)); k.Outward(f, new V3(0, 0, 3)); }

        // ---------- 毎コマ ----------
        /// <summary>dt = 遊びの秒。eye = 目の場所</summary>
        public void Tick(float dt, Vector3 eye)
        {
            foreach (var q in w.kyu)
            {
                bool naka = q.id == "kikan"; if (naka != w.naka) continue; var C = KyoView.U(q.C); float d = (C - eye).magnitude; if (d > 150) continue; Vector3 N = KyoView.U(q.N), Wv = KyoView.U(q.Ue); var Q = Quaternion.LookRotation(-N, Wv); float h = q.hiraku, e = h * h * (3 - 2 * h);
                if (naka) za[q].transform.SetPositionAndRotation(C, Q * Quaternion.Euler(0, 0, -q.kaku * Mathf.Rad2Deg));
                if (q.koware && kowareta.Add(q) && q.kowareT < 0.5f) for (int i = 0; i < HANE; i++) { var g = Quaternion.AngleAxis(-i * 60f, Vector3.forward); var dir = Q * (g * Vector3.up); tobu.Add(new Tobu { p = C + dir * 0.9f + N * 0.2f, v = (dir * UnityEngine.Random.Range(5f, 10f) + N * UnityEngine.Random.Range(6f, 13f)), ax = UnityEngine.Random.onUnitSphere, q = Q * g, rot = UnityEngine.Random.Range(6f, 15f) }); } if (!q.koware) kowareta.Remove(q);
                // 紅い月：こわれると、暗い
                float pu = 0.82f + 0.18f * MathF.Sin(w.time * 3.1f), tk = q.koware ? Mathf.Max(0.10f, 1.1f - q.kowareT * 1.6f) : q.on ? 0.62f + 0.40f * e * pu : 0.30f; km.Oku(tsuki, C, Q, 1, tk);
                if (!q.koware) for (int i = 0; i < HANE; i++) { float ga = -i * 60f; var g = Quaternion.AngleAxis(ga, Vector3.forward); var hd = Q * (g * Vector3.up); km.Oku(hane, C + hd * (0.98f * e) - Q * Vector3.forward * (0.02f + 0.16f * e), Q * g * Quaternion.AngleAxis(-46 * e, Vector3.forward) * Quaternion.AngleAxis(16 * e, Vector3.right), 1); }
                // 鋲
                bool nerau = q.on && !q.koware && q.hirakuTo <= 0; foreach (var b in q.byo) { var p = KyoView.U(b.P); var n = KyoView.U(b.N); var up = Vector3.Cross(n, Mathf.Abs(n.y) > 0.9f ? Vector3.right : Vector3.up); var bq = Quaternion.LookRotation(-n, up); km.Oku(byo, p, bq, 1); bool hint = w.nanido > 0 || b.hon; float g = q.koware ? 0 : b.utare > 0 ? 1.1f + b.utare * 1.6f : b.choku >= 0 ? 1.3f : nerau && hint ? 0.85f + 0.35f * MathF.Sin(w.time * 4 + b.ang * 2) : 0.12f; var c = b.choku >= 0 || b.utare > 0 ? new Color(1, 1, 1) : new Color(1.0f, 0.84f, 0.50f); km.Oku(byoHikari, p, bq, 1, g, c); if (nerau && hint || b.choku >= 0) km.Oku(wa, p, bq, 1 + (b.utare > 0 ? b.utare * 0.9f : 0.06f * MathF.Sin(w.time * 4)), g * 0.9f, c); }
            }
            for (int i = tobu.Count - 1; i >= 0; i--) { var t = tobu[i]; t.t += dt; if (t.t > 2.6f) { tobu.RemoveAt(i); continue; } t.v += Vector3.down * (15 * dt); t.v *= Mathf.Exp(-0.3f * dt); t.p += t.v * dt; t.q = Quaternion.AngleAxis(t.rot * dt * Mathf.Rad2Deg, t.ax) * t.q; tobu[i] = t; km.Oku(hane, t.p, t.q, t.t > 2.2f ? (2.6f - t.t) / 0.4f : 1); }
        }
        public void Kesu() { tobu.Clear(); kowareta.Clear(); foreach (var q in w.kyu) if (q.koware) kowareta.Add(q); }
    }
}
