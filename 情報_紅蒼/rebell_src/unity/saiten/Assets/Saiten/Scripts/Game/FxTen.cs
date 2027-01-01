using System.Collections.Generic;
using UnityEngine;
using Random = UnityEngine.Random;

namespace Saiten
{
    /// <summary>続いて見える物：チョークと、その線・円・長さの字、ねらいの印、槍の予告、とどめの紅い円、花丸、弾、熱い線、蒸気</summary>
    public sealed partial class Fx
    {
        Vector4 mannaka; bool mannakaOk; /// <summary>たての断面だけがやわらかい、まっすぐな光（長さの向きには、かすれない）</summary>
        Vector4 Hikarisuji { get { if (!mannakaOk) { var t = T("streak"); float m = (t.x + t.z) * 0.5f; mannaka = new Vector4(m, t.y, m, t.w); mannakaOk = true; } return mannaka; } }
        float shibuki, minawa, jouki, hinoko, neraiS = 1, neraiT; Vector3 neraiO; float yobi; readonly List<Vector3> fude = new List<Vector3>(); float fuA0, fuA, fuR = 1.235f; Kyusho fuK; readonly float[] futosa = new float[3];
        void TenKesu() { kabe.Clear(); chT = kakuT = hikariT = 9; yureT = 0; fuK = null; fudaT = -1; OkiKesu(); }
        static Color Ko(Color a, Color b, float t) { return Color.Lerp(a, b, t); }

        /// <summary>粒を出しつづける物</summary>
        void Tsuzuku(float dt)
        {
            var o = w.o; var p = V(o.Mi); chT += dt; kakuT += dt; hikariT += dt; FudeOu(); if (dt <= 0) return;
            // 浅い水の中を走る足もと、線を滑る粉、落ちる時の風
            if (!w.naka && o.bone < 0 && o.j == Otoko.J.Tatsu && p.y < Shima.SUI + 0.02f) { float v = o.v.Flat; shibuki += dt * v; if (v > 1 && shibuki > 0.62f) { shibuki = 0; Kosibuki(p, v > 4 ? 7 : 3, 1.2f + v * 0.36f, 0.22f); Jimen(new Vector3(p.x, Shima.SUI, p.z), 0.4f, 1.7f, 0.6f, Mizu, 0.55f, "ringThin", 0.3f); } }
            if (o.j == Otoko.J.Suberu) { var t = p + Vector3.up * 2.0f; for (int i = 0; i < 2; i++) { if (Random.value < 0.6f) Add(new Part { p = t + Random.insideUnitSphere * 0.12f, v = V(o.v) * 0.45f + Random.insideUnitSphere * 1.2f + Vector3.down * 1.6f, s0 = 0.14f, s1 = 0.5f, life = Rn(0.2f, 0.45f), c = SHIRO, k = 0.85f, over = 0.45f, tile = T("mist" + i), drag = 3, grav = 1, rot = Rn(0, 6), wide = 1 }); Hibana(t, V(o.v) * Rn(0.1f, 0.5f) + Random.insideUnitSphere * 3.5f, 0.14f, Rn(0.15f, 0.35f), i == 0 ? KIN : SHIRO, 1.8f, 12); } }
            // 巨人の蹄のまわりの、白い水ぎわ
            if (!w.naka && w.u.shizumi < 6) { minawa += dt; if (minawa > 0.55f) { minawa = 0; for (int i = 0; i < 4; i++) { var f = V(w.u.ashi[i].at); if (f.y < Shima.SUI + 1.0f && Umi(f)) Jimen(new Vector3(f.x, Shima.SUI, f.z), 9.5f + Rn(-1, 1), 14.5f, 1.8f, Mizu, 0.42f, "awa", 0.32f); } } }
            // 身ぶるい：ぬれた体から、しずくが飛ぶ
            if (yureT > 0) { yureT -= dt; if (!w.naka) for (int i = 0; i < 5; i++) { var a = p + Random.insideUnitSphere * 13 + Vector3.up * 4; Add(new Part { p = a, v = new Vector3(Rn(-11, 11), Rn(-2, 6), Rn(-11, 11)), s0 = Rn(0.07f, 0.22f), s1 = 0.05f, life = Rn(0.5f, 1.1f), c = Mizu, k = 1.1f, over = 0.9f, tile = T("shizuku"), grav = 13, drag = 0.3f, sui = 1, wide = 1 }); } }
            foreach (var h in w.tai.k) { if (!h.on) continue; if (h.j == Kihei.J.Tame && Random.value < dt * 34) { var r = Ro(h); var d = Random.onUnitSphere * Rn(0.8f, 1.6f); Add(new Part { p = r + d, v = -d * 3.4f, s0 = 0.14f, s1 = 0.05f, life = 0.28f, c = KURE, k = 2, tile = T("glow"), wide = 1 }); } if (h.j == Kihei.J.Kowareru && h.jt > 0.4f && h.jt < 1.5f && Random.value < dt * 26) { var a = V(h.p) + new Vector3(Rn(-0.7f, 0.7f), Rn(0.1f, 1.6f), Rn(-0.7f, 0.7f)); Puff(a, Vector3.up * Rn(0.6f, 2), 0.16f, 0.05f, Rn(0.4f, 0.9f), HEI, 2.0f, "glow", 0, 1, -1); } if (h.j == Kihei.J.Fura && Random.value < dt * 18) Hibana(V(h.Mune) + Random.insideUnitSphere * 0.4f, Random.onUnitSphere * 3, 0.14f, 0.3f, KIN, 2.0f); }
            if (w.naka) NakaTsuzuku(dt); else OkiTsuzuku(dt);
        }
        Vector3 Ro(Kihei h) { return hv != null ? hv.Ro(h.id) : V(h.Ro); }
        void NakaTsuzuku(float dt)
        {
            var g = w.ki; hinoko += dt * 15 * g.ro; while (hinoko > 1) { hinoko -= 1; var a = new Vector3(Rn(-8, 8), -10, Rn(16.5f, 34)); Add(new Part { p = a, v = new Vector3(Rn(-0.6f, 0.6f), Rn(2.2f, 5.2f), Rn(-0.6f, 0.6f)), s0 = Rn(0.06f, 0.16f), s1 = 0.04f, life = Rn(2.0f, 4.2f), c = DAI, k = 2.2f, tile = T("glow"), drag = 0.1f, grav = -0.5f, wide = 1 }); }
            jouki += dt; bool deru = jouki > 0.045f; if (deru) jouki = 0; for (int i = 0; i < g.ana.Length; i++) { float x = g.Ikioi(i); if (x <= 0 || !deru) continue; var a = V(g.ana[i].p); if (x < 0.5f) { if (Random.value < 0.5f) Moya(a + Vector3.up * 0.1f, Vector3.up * (1 + x * 9), 0.3f, 1.2f, 0.6f, YUGE, 0.4f); } else { Moya(a + Random.insideUnitSphere * 0.25f, Vector3.up * Rn(9, 14) + Random.insideUnitSphere * 1.2f, 0.7f, 3.0f, Rn(0.5f, 0.9f), YUGE, 0.72f); if (Random.value < 0.4f) Hibana(a, Vector3.up * Rn(10, 17) + Random.insideUnitSphere * 2, 0.16f, 0.35f, DAI, 1.6f); } }
        }

        // ---------- 線と印（毎コマ、ならべなおす） ----------
        void Ten(float dt)
        {
            FudaUgoku(dt); if (Batch.mute) return; if (!w.naka) OkiKaku(); NamiKaku(dt); ChokuKaku(dt); EnKaku(); NeraiKaku(dt); KimeKaku(); HeiKaku(); if (w.naka) SenkoKaku(); else SotoKaku(dt); AraKaku(); HanaKaku(); FudaKaku();
        }
        void NamiKaku(float dt)
        {
            for (int i = kabe.Count - 1; i >= 0; i--)
            {
                var n = kabe[i]; n.t += dt; n.r += n.v * dt; if (n.t > n.life) { kabe.RemoveAt(i); continue; } kabe[i] = n; float u = n.t / n.life, al = Mathf.Min(1, (1 - u) * 2.2f) * Mathf.Min(1, n.t * 12), h = n.h * (0.55f + 0.45f * Mathf.Sin(Mathf.Min(1, u * 1.3f) * Mathf.PI)); var C = C32(Mizu, al, 0.92f); bool yoko = n.mae.sqrMagnitude > 0.1f; int M = yoko ? 14 : Mathf.Clamp((int)(n.r * 6.283f / 3.4f), 14, 48); var sd = Vector3.Cross(Vector3.up, n.mae);
                Vector3 P(int k) { if (yoko) return n.p + n.mae * n.r + sd * ((k / (float)M - 0.5f) * n.w); return n.p + Dir(k * 6.2832f / M) * n.r; } for (int k = 0; k < M; k++) { var a = P(k); var b2 = P(k + 1); var soto = yoko ? n.mae : ((a + b2) * 0.5f - n.p).normalized; float hh = h * (0.72f + 0.28f * Mathf.Sin(k * 2.4f + n.t * 9)); var t = T("mizu" + k % 3); a.y = b2.y = Shima.SUI - 0.1f; var ex = (b2 - a) * 0.22f; b.Quad(a - ex, a - ex + Vector3.up * hh + soto * hh * 0.45f, b2 + ex + Vector3.up * hh + soto * hh * 0.45f, b2 + ex, (k & 1) == 0 ? t : new Vector4(t.z, t.y, t.x, t.w), C, C, C, C, 1.0f); }
            }
        }
        /// <summary>つながった順の番号。返り値は、刺さっている数</summary>
        int Jun(int[] r) { int n = 0, last = -1; for (int g = 0; g < 3; g++) { int k = -1; for (int i = 0; i < 3; i++) if (w.c.hon[i].s == Choku.S.Sasaru && (last < 0 || w.c.hon[i].jun > w.c.hon[last].jun) && (k < 0 || w.c.hon[i].jun < w.c.hon[k].jun)) k = i; if (k < 0) break; r[n++] = k; last = k; } return n; }
        readonly int[] jun = new int[3];
        void ChokuKaku(float dt)
        {
            var c = w.c; for (int i = 0; i < 3; i++)
            {
                var h = c.hon[i]; if (h.s == Choku.S.Te) continue; var p = V(h.p); float dist = (p - eye).magnitude, s = Mathf.Clamp(dist * 0.028f, 0.55f, 1.5f); if (h.s == Choku.S.Sasaru)
                {
                    var n = h.to.byo != null ? V(h.to.byo.N) : V(w.a.OutD(h.to.bone, h.to.n)); if (n.sqrMagnitude < 0.1f) n = Vector3.up; float buru = Mathf.Sin(h.t * 70) * Mathf.Exp(-h.t * 9) * 9; var q = Quaternion.LookRotation(n) * Quaternion.Euler(buru + 7, buru * 0.6f, 0); km.Oku(boku, p - n * 0.10f * s, q, s, 1.0f, Color.white); float fu = h.t > c.nagasa - 3 && Mathf.Repeat(h.t * 3, 1) < 0.4f ? 0.3f : 1; Ita(p + n * s * 0.5f, 1.1f * s + 0.3f, SHIRO, 0.42f * fu, 1, "glow");
                }
                else { if (h.s == Choku.S.Tobu && h.t < 0) continue; var to = h.s == Choku.S.Tobu ? V(c.P(h.to)) : V(w.o.Mune); var d = (to - p).normalized; if (d.sqrMagnitude < 0.1f) d = F; km.Oku(boku, p - d * s, Quaternion.LookRotation(d) * Quaternion.Euler(0, 0, time * 900), s, 1, Color.white); float L = Mathf.Min(h.s == Choku.S.Tobu ? h.t * Choku.HAYASA : 5, 9); Himo(p - d * L, p, 0.22f, T("streak"), SHIRO, 0.8f, 0.25f, 1.5f, 30, 3); if (dt > 0 && Random.value < 0.7f) Kona(p, -d, 1, 2, 0.3f); }
            }
            int m = Jun(jun); var kq = m == 3 ? c.hon[jun[0]].to.byo?.k : null; bool wa = kq != null && kq.en >= 0; float usu = wa ? Mathf.Max(0.22f, 1 - kq.en * 0.8f) : 1; for (int i = 1; i < m; i++) { var a = c.hon[jun[i - 1]]; var h = c.hon[jun[i]]; Vector3 A = V(a.p), B = V(h.p); float g = Mathf.Clamp01(h.t / 0.15f), kie = h.t > c.nagasa - 3 && !c.tomeru && Mathf.Repeat(h.t * 3, 1) < 0.4f ? 0.45f : 1; var E = Vector3.Lerp(A, B, g); Himo(A, E, 0.75f, Hikarisuji, SHIRO, 0.20f * usu * kie, 0, 1, 40, 9); Himo(A, E, 0.17f, T("choku"), SHIRO, 0.98f * usu * kie, 0.9f, 1.05f, 2.6f, 3.2f); if (g < 1) Ita(E, 1.6f, SHIRO, 1, 2, "star"); }
        }
        /// <summary>中心から鋲までの、点線と長さ。円の線。ずれた円</summary>
        void EnKaku()
        {
            var c = w.c; foreach (var q in w.kyu)
            {
                if ((q.id == "kikan") != w.naka || q.koware) continue; var C = V(q.C); var N = V(q.N); if ((C - eye).sqrMagnitude > 130 * 130) continue; int n = 0; foreach (var bb in q.byo) if (bb.choku >= 0) n++; if (n == 0 && q.hiraku <= 0) continue; float naga = -1; bool onaji = n > 1; foreach (var bb in q.byo) if (bb.choku >= 0) { if (naga < 0) naga = bb.r; else if (Mathf.Abs(naga - bb.r) > 0.05f) onaji = false; }
                float usu = Mathf.Clamp01(1.15f - Mathf.Max(0, q.en) * 0.6f); foreach (var bb in q.byo)
                {
                    if (bb.choku < 0) continue; var h = c.hon[bb.choku]; float g = Mathf.Clamp01((h.t - 0.06f) / 0.22f); if (g <= 0) continue; var P = V(bb.P) + V(bb.N) * 0.16f; var A = C + N * 0.62f; float L = (P - A).magnitude; var d = (P - A) / L; const float ME = 0.42f; for (float x = 0; x < L * g; x += ME) Himo(A + d * x, A + d * Mathf.Min(x + ME * 0.58f, L * g), 0.085f, T("choku"), SHIRO, 0.92f * usu, 0.85f, 1, 9, 2.4f);
                    if (g >= 1 && q.en < 0.99f) { var mid = Vector3.Lerp(A, P, 0.58f) + N * 0.35f; float s = Mathf.Clamp((mid - eye).magnitude * 0.026f, 0.28f, 1.5f); Moji(bb.r.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + "m", mid + U * s * 0.55f, s, onaji ? SHIRO : n > 1 ? Ko(SHIRO, KURE, 0.75f) : SHIRO, usu); }
                    if (onaji) { var mid = Vector3.Lerp(A, P, 0.32f); var sd = Vector3.Cross(d, mid - eye).normalized; float s = Mathf.Clamp((mid - eye).magnitude * 0.010f, 0.16f, 0.6f); for (int z = -1; z <= 1; z += 2) Himo(mid + d * (z * s * 0.30f) - sd * s, mid + d * (z * s * 0.30f) + sd * s, 0.09f, T("choku"), KIN, 0.95f, 0.85f, 1.1f, 9, 2.6f); }
                }
                if (q.en > 0)
                {
                    float a0 = 0; foreach (var bb in q.byo) if (bb.choku >= 0) { a0 = bb.ang; break; } int M = Mathf.Max(2, (int)(72 * q.en) + 1); for (int i = 0; i < M && i < ore.Length; i++) { float a = a0 + 6.2832f * q.en * i / (M - 1); var l = q.Wa(a, out var nn); ore[i] = V(w.a.Out(q.bone, l)) + V(w.a.OutD(q.bone, nn)) * 0.20f; }
                    float fu = q.nokori < 3 && q.hirakuTo > 0 && Mathf.Repeat(time * 3, 1) < 0.35f ? 0.4f : 1, al = Mathf.Clamp01(q.hiraku * 3 + 0.2f) * fu; Oresen(M, 1.1f, Hikarisuji, KURE, 0.34f * al, 0, 1.2f, 40, 12); Oresen(M, 0.20f, T("choku"), Ko(SHIRO, KURE, 0.30f), al, 0.92f, 1.15f, 2.6f, 3.6f);
                }
                if (q.on && q.hiraku > 0.3f && w.kime == null) { float pu = 0.8f + 0.2f * Mathf.Sin(time * 5); Ita(C + N * 1.0f, 5.5f, KURE, 0.36f * q.hiraku * pu, 1, "glow"); Ita(C + N * 0.9f, 2.6f + 0.5f * pu, SHIRO, 0.40f * q.hiraku * pu, 1, "star"); }
            }
            if (chT < 1.5f) { float al = Mathf.Min(1, (1.5f - chT) * 3), s = Mathf.Clamp((chP - eye).magnitude * 0.03f, 0.5f, 2); Vector3 n = Vector3.Cross(R, U); for (int i = 0; i <= 48; i++) { float a = i * 6.2832f / 48; ore[i] = chP + (R * Mathf.Cos(a) + U * Mathf.Sin(a)) * s * 0.75f; } Oresen(49, 0.12f, T("choku"), KURE, al, 0.9f, 1.1f, 2, 3.2f); Ita(chP, s, KURE, al, 1.1f, "nx", 0.9f); Himo(chP, chQ, 0.10f, T("choku"), KURE, al * 0.8f, 0.8f, 1, 2.6f, 2.4f); }
        }
        void NeraiKaku(float dt)
        {
            var c = w.c; neraiT += dt; if (!c.aru || !w.buki || w.bamen || w.kime != null) { neraiS = 1.8f; return; } var p = V(c.neraiP); if ((p - neraiO).sqrMagnitude > 9) neraiS = 1.8f; neraiO = p; neraiS = Mathf.Lerp(neraiS, 1, 1 - Mathf.Exp(-dt * 16)); float d = (p - eye).magnitude; bool byo = c.nerai.m == Choku.M.Byo, hei = c.nerai.m == Choku.M.Kihei, mono = c.nerai.m == Choku.M.Shikake; var q = p + (eye - p) / d * Mathf.Min(0.9f, d * 0.2f); float px = d / pm; if (byo || hei || mono) { var col = hei ? HEI : KIN; float s = Mathf.Max(hei ? 2.0f : 1.35f, px * 46) * neraiS; Ita(q, s, col, 0.95f, 1.2f, "ringThin", 0.35f, neraiT * 1.2f); for (int i = 0; i < 4; i++) { float a = neraiT * 1.2f + i * 1.5708f; var v = R * Mathf.Cos(a) + U * Mathf.Sin(a); Himo(q + v * s * 0.36f, q + v * s * 0.56f, 0.05f, T("choku"), col, 1, 0.8f, 1.2f, 9, 3.0f); } } else Ita(q, Mathf.Max(0.16f, px * 11), SHIRO, 0.75f, 1.1f, "ten", 0.5f);
        }
        /// <summary>鉛筆の先が、中心のまわりをどれだけ回ったか（写さないコマでも、数えておく）</summary>
        void FudeOu()
        {
            var q = w.kime; if (q == null || ov == null || w.kimeT < 0.30f) { fuK = null; return; } Vector3 C = V(q.C), N = V(q.N), f = V(ov.b.Fude) - C; float a = Mathf.Atan2(Vector3.Dot(f, V(q.Migi)), Vector3.Dot(f, V(q.Ue))); if (fuK != q) { fuK = q; fuA0 = fuA = a; } fuA += Mathf.DeltaAngle(fuA * Mathf.Rad2Deg, a * Mathf.Rad2Deg) * Mathf.Deg2Rad; fuR = Mathf.Clamp((f - N * Vector3.Dot(f, N)).magnitude, 1.0f, 1.6f);
        }
        /// <summary>とどめ：コンパスの鉛筆の先が引く、紅い円</summary>
        void KimeKaku()
        {
            var q = fuK; if (q == null) return; Vector3 C = V(q.C), N = V(q.N), X = V(q.Migi), Y = V(q.Ue); float sp = Mathf.Clamp(fuA - fuA0, -6.2832f, 6.2832f), hi = w.kimeT > 1.2f ? 1.5f : 1; int M = Mathf.Clamp((int)(Mathf.Abs(sp) * 12) + 2, 2, 78); for (int i = 0; i < M; i++) { float g = fuA0 + sp * i / (M - 1); ore[i] = C + N * 0.46f + (Y * Mathf.Cos(g) + X * Mathf.Sin(g)) * fuR; }
            Oresen(M, 0.9f, Hikarisuji, KURE, 0.55f, 0, 1.4f * hi, 40, 10); Oresen(M, 0.13f, T("choku"), Ko(KURE, SHIRO, 0.25f), 1, 0.7f, 1.6f * hi, 3, 3.4f); if (w.kimeT < 1.2f) { var e = ore[M - 1]; Ita(e, 1.5f, KURE, 1, 2.0f, "star"); Ita(e, 1.0f, SHIRO, 0.9f, 1.6f, "glow"); if (Random.value < 0.8f) Hibana(e, Vector3.Cross(N, ore[M - 1] - C).normalized * Rn(-6, 2) + N * Rn(1, 4), 0.14f, 0.3f, KIN, 2.2f, 10); }
        }
        void HeiKaku()
        {
            foreach (var h in w.tai.k)
            {
                if (!h.on || h.j == Kihei.J.Kie) continue; var g = V(h.p); float kie = h.j == Kihei.J.Kowareru ? Mathf.Clamp01(1.2f - h.jt) : 1; if (h.j != Kihei.J.Tobu) b.Quad(g + Vector3.up * 0.06f, Vector3.right * 1.0f, Vector3.forward * 1.0f, T("shadow"), new Color(0, 0, 0, 0.62f * kie), 0); if (h.j == Kihei.J.Tame) { var r = Ro(h); float x = Mathf.Clamp01(h.jt / Kihei.TAME); Ita(r, 0.8f + 2.0f * x, KURE, 0.45f + 0.35f * x, 1.0f + 0.4f * x, "glow"); Ita(r, 0.3f + 1.0f * x, SHIRO, 0.7f * x, 1.0f, "star"); var to = V(h.nerai); var d = to - r; float L = d.magnitude; if (L > 0.5f) Himo(r, r + d * Mathf.Min(1, x * 1.6f), 0.05f, T("choku"), KURE, 0.35f + 0.5f * x, 0.1f, 1.3f, 3, 1.8f); }
                else if (h.ikiteru && h.j != Kihei.J.Neru && hv != null) { var k = hv.Kao(h.id); Ita(k, 0.95f, HEI, 0.30f * h.hikari, 1, "glow"); }
            }
            foreach (var t in w.tai.tama) { if (!t.on) continue; var p = V(t.p); var d = V(t.v).normalized; var c = t.kaeshi ? KIN : KURE; Himo(p - d * (t.kaeshi ? 4.2f : 2.6f), p + d * 0.3f, 0.55f, T("streak"), c, 1, 0, 1.6f, 30, 4); Ita(p, 1.5f, c, 0.9f, 1.3f, "glow"); Ita(p, 0.55f, SHIRO, 1, 1.6f, "glow", 0.3f); if (Random.value < 0.4f) Puff(p, Random.insideUnitSphere * 0.6f, 0.3f, 0.08f, 0.35f, c, 1.4f); }
            if (kakuT < 0.42f) { float al = Mathf.Min(1, (0.42f - kakuT) * 5), s = 0.9f * (1 + 0.25f * Mathf.Min(1, kakuT * 8)); var r = Vector3.Cross(Vector3.up, kakuN).normalized; Vector3 o = kakuP - r * s * 0.5f - Vector3.up * s * 0.5f; Himo(o, o + Vector3.up * s * 1.6f, 0.13f, T("choku"), KIN, al, 0.8f, 1.5f, 3, 3.4f); Himo(o, o + r * s * 1.6f, 0.13f, T("choku"), KIN, al, 0.8f, 1.5f, 3, 3.4f); float z = s * 0.34f; Himo(o + r * z, o + r * z + Vector3.up * z, 0.08f, T("choku"), SHIRO, al, 0.8f, 1.4f, 3, 2.6f); Himo(o + Vector3.up * z, o + r * z + Vector3.up * z, 0.08f, T("choku"), SHIRO, al, 0.8f, 1.4f, 3, 2.6f); }
            var ot = w.o; if (ot.j == Otoko.J.Modoru) { var a = V(ot.Mune) + Vector3.up * 0.7f; var e = V(ot.Saigo); Himo(a, e, 0.5f, Hikarisuji, SHIRO, 0.25f, 0, 1, 40, 6); Himo(a, e, 0.13f, T("choku"), SHIRO, 1, 0.9f, 1.1f, 2.6f, 3); }
            if (w.sukui) { var e = V(ot.Saigo); float d = (e - eye).magnitude, x = Mathf.Repeat(w.sukuiT * 1.6f, 1), s = Mathf.Max(1.6f, d / pm * 60); Ita(e, s * (1.7f - 0.7f * x), SHIRO, x, 1.4f, "ring", 0.3f); Ita(e, s * 0.9f, KIN, 0.9f, 1.4f, "star"); var a = V(ot.Mune); for (int i = 0; i < 12; i++) { float u0 = (i + x) / 12; Himo(Vector3.Lerp(a, e, u0), Vector3.Lerp(a, e, Mathf.Min(1, u0 + 0.045f)), 0.09f, T("choku"), SHIRO, 0.75f, 0.6f, 1, 9, 2.6f); } }
        }
        void SenkoKaku()
        {
            var g = w.ki; float pu = 0.88f + 0.12f * Mathf.Sin(time * 41) * Mathf.Sin(time * 27); void Suji(Vector3 a, Vector3 c, float k) { Himo(a, c, 1.5f, Hikarisuji, new Color(1, 0.22f, 0.20f), 0.38f * k, 0, 1.2f, 60, 14); Himo(a, c, 0.42f, Hikarisuji, new Color(1, 0.36f, 0.24f), 0.95f * k, 0.1f, 1.7f, 60, 6); Himo(a, c, 0.16f, Hikarisuji, SHIRO, k, 0.3f, 1.9f, 60, 3); }
            if (g.senko) { var a = new Vector3(-Kikan.KABE_X + 0.3f, Kikan.SENKO_Y, Kikan.SENKO_Z); var e = g.magari ? V(g.magariP) : new Vector3(Kikan.KABE_X, Kikan.SENKO_Y, Kikan.SENKO_Z); Suji(a, e, pu); Ita(a, 1.8f, KURE, 0.9f, 1.4f, "glow"); if (g.magari) { var q = V(g.magariQ); Suji(e, q, pu); Ita(e, 3.2f, KIN, 1, 1.6f, "star"); Ita(e, 2.4f, KURE, 0.9f, 1.3f, "glow"); Ita(q, 2.6f, KURE, 0.9f, 1.4f, "glow"); if (Random.value < 0.6f) Hi(q, (e - q).normalized, 1, 6, KIN); if (Random.value < 0.4f) Hi(e, V(w.o.Mae), 1, 6, KIN); } else { Ita(e, 2.2f, KURE, 0.9f, 1.4f, "glow"); if (Random.value < 0.5f) Hi(e, Vector3.left, 1, 5, DAI); } }
            for (int i = 0; i < g.ana.Length; i++) { float x = g.Ikioi(i); if (x > 0 && x < 0.5f) b.Quad(V(g.ana[i].p) + Vector3.up * 0.09f, Vector3.right * 1.5f, Vector3.forward * 1.5f, T("keikoku"), C32(DAI, 0.35f + 0.65f * x * 5, 0.1f), 1.3f); } Ita(new Vector3(0, -8.5f, 25), 34, new Color(1, 0.34f, 0.12f), 0.42f * g.ro, 1, "glow");
        }
        void SotoKaku(float dt)
        {
            // 走査の光
            if (w.sukyan >= 0) { var s = V(w.KyoKao) + V(w.u.Mae) * 7; var o = V(w.o.p); float y = Mathf.Lerp(2.3f, 0.1f, w.sukyan); var m = o + Vector3.up * y; var sd = Vector3.Cross(Vector3.up, (m - s).normalized).normalized; for (int i = 0; i < 9; i++) { float x = (i - 4) / 4f * 1.7f; Himo(s, m + sd * x + (m - s).normalized * 1.5f, 0.10f, Hikarisuji, KURE, i == 0 || i == 8 ? 0.55f : 0.20f, 0, 1, 90, 2.2f); } Himo(m - sd * 1.6f, m + sd * 1.6f, 0.10f, T("choku"), KURE, 1, 0.3f, 1.8f, 9, 3); Ita(s, 7, KURE, 0.8f, 1.3f, "glow"); }
            // 目の、にじみ（正面から見た時ほど強い）
            if (w.me > 0.02f) { var k = V(w.KyoKao) + V(w.u.Mae) * 6.5f; var d = (eye - k); float z = Vector3.Dot(d.normalized, V(w.a.OutD((int)Kyohei.B.Kabuto, V3.fwd))); if (z > 0) { for (int q = -1; q <= 1; q += 2) { var g = V(w.u.At(Kyohei.B.Kabuto, new V3(2.7f * q, 102.1f, 6.4f))); Ita(g + (eye - g).normalized * 2.0f, 5.6f, KURE, 0.42f * z * w.me, 1, "glow"); } var h = V(w.u.At(Kyohei.B.Kabuto, new V3(0, 102.4f, 7.5f))); Ita(h + (eye - h).normalized * 3.0f, 13, KURE, 0.20f * z * w.me, 1, "glow"); } }
            // 槍の予告の輪
            if (w.yariT >= 0) { var p = V(w.yariP) + Vector3.up * 0.14f; float x = Mathf.Clamp01(w.yariT / 2.2f), pu = 0.75f + 0.25f * Mathf.Sin(time * (10 + 20 * (1 - x))); void Wa(float s, float al, string t) { b.Quad(p, Vector3.right * s, Vector3.forward * s, T(t), C32(KURE, al, 0.35f * al), 1.5f); } Wa(2.7f, pu, "keikoku"); Wa(2.7f + 6 * x, 0.35f + 0.55f * (1 - x), "ring"); var bm = T("beam"); var rt = new Vector3(R.x, 0, R.z).normalized * 1.6f; var C0 = C32(KURE, 0.45f * (1 - x) + 0.10f, 0); var C1 = C32(KURE, 0, 0); b.Quad(p - rt, p - rt + Vector3.up * 26, p + rt + Vector3.up * 26, p + rt, new Vector4(bm.x, bm.w, bm.z, bm.w - 0.002f), C0, C1, C1, C0, 1); }
            // 沖の、紅と蒼の光
            if (hikariT < 1.6f) { float u = hikariT / 1.6f, al = Mathf.Sin(Mathf.Min(1, u * 5) * 1.5708f) * (1 - u); var c = hikariAo ? KURE : AO; Ita(hikariP, 260, c, 0.75f * al, 1.2f, "glow"); Ita(hikariP, 90, SHIRO, 0.8f * al, 1.2f, "star"); }
            foreach (var q in w.kyu) if (q.on && !q.koware && q.hiraku < 0.4f && q.id != "kikan" && (V(q.C) - eye).sqrMagnitude < 170 * 170 && Vector3.Dot(V(q.N), eye - V(q.C)) > 0) Ita(V(q.C) + V(q.N) * 0.8f, 4.5f, KURE, 0.30f + 0.12f * Mathf.Sin(time * 3), 1, "glow");
        }
        /// <summary>荷の粗：蹄のボルト（一つ、から）、ねじ三種類、書きおき、値札、天地無用の札。腹の中の湯のみと計器は、機関室の形にある</summary>
        void AraKaku()
        {
            if (w.naka) return; foreach (var s in w.shikake)
            {
                if (s.shu != "ara" || s.naka) continue; Vector3 p = V(s.P(w.a)), n = V(w.a.OutD(s.bone, s.n)); if ((p - eye).sqrMagnitude > 70 * 70 || Vector3.Dot(n, eye - p) < 0 && s.id != "hata") continue; string t; float a, h, uki = 0.10f; switch (s.id) { case "hizume": t = "boruto"; a = 1.9f; h = 0.74f; break; case "shippo": t = "neji"; a = 0.46f; h = 0.162f; uki = 0.05f; break; case "kura": t = "fuda_kaki"; a = 1.0f; h = 0.725f; uki = 0.24f; break; case "hata": t = "fuda_ne"; a = 0.95f; h = 0.664f; break; default: t = "fuda_ten"; a = 0.80f; h = 0.552f; break; }
                var yo = s.id == "hata" ? Vector3.up : V(w.a.OutD(s.bone, V3.up)); var y = (yo - n * Vector3.Dot(yo, n)).normalized; var x = Vector3.Cross(y, -n); var iro = C32(new Color(0.66f, 0.70f, 0.84f), 1, 1);
                if (s.id == "hata") { float g = 0.62f + 0.10f * Mathf.Sin(time * 1.7f); var x2 = x * Mathf.Cos(g) - y * Mathf.Sin(g); var y2 = x * Mathf.Sin(g) + y * Mathf.Cos(g); var ana = p + n * 0.35f - y * 0.55f; Himo(p + n * 0.05f, ana, 0.05f, T("choku"), new Color(0.75f, 0.72f, 0.66f), 0.9f, 1, 1, 9, 1.4f); p = ana + x2 * (a * 0.84f); x = x2; y = y2; uki = 0; }
                b.Quad(p + n * uki, x * a, y * h, T(t), iro, 1);
            }
        }
        /// <summary>見つけた荷の粗に、紅いしるし。終わりの花丸</summary>
        void HanaKaku()
        {
            foreach (var s in w.shikake) if (s.shu == "ara" && s.sumi && s.naka == w.naka) { var p = V(s.P(w.a)) + V(w.a.OutD(s.bone, s.n)) * 0.35f; float d = (p - eye).magnitude; if (d < 60) Ita(p, Mathf.Clamp(d * 0.07f, 0.9f, 2.2f), KURE, 0.95f, 1.1f, "nv", 0.92f); }
            if (w.hana < 0) return; { Vector3 P = V(w.a.Out(w.hanaB, w.hanaP)), N = V(w.a.OutD(w.hanaB, w.hanaN)), X = Vector3.Cross(Vector3.up, N).normalized, Y = Vector3.Cross(N, X); float r = w.hanaR, h = w.hana; const int M = 56; Vector3 At(float x, float y) { return P + N * 0.16f + (X * -x + Y * y) * r; }
                int n = Mathf.Clamp((int)(M * h / 0.42f) + 1, 1, M); for (int i = 0; i < n; i++) { float u = i / (M - 1f), g = u * 6.2832f * 2.35f, q = 0.05f + 0.52f * u; ore[i] = At(Mathf.Sin(g) * q, Mathf.Cos(g) * q); } Oresen(n, 0.17f, T("choku"), KURE, 1, 0.95f, 1.2f, 2.6f, 3.2f);
                if (h > 0.42f) { float z = (h - 0.42f) / 0.58f; n = Mathf.Clamp((int)(90 * z) + 1, 1, 91); for (int i = 0; i < n; i++) { float u = i / 90f, g = u * 6.2832f, q = 0.70f + 0.27f * Mathf.Abs(Mathf.Sin(u * Mathf.PI * 8)); ore[i] = At(Mathf.Sin(g) * q, Mathf.Cos(g) * q); } Oresen(n, 0.17f, T("choku"), KURE, 1, 0.95f, 1.2f, 2.6f, 3.2f); } if (h > 0 && h < 1) Ita(ore[Mathf.Max(0, n - 1)], 0.8f, SHIRO, 0.9f, 1.4f, "star"); }
        }
        // 襟の「宿直」の札：朝の風に外れて、回りながら、左の上へ舞う
        float fudaT = -1; Vector3 fudaP, fudaV; Quaternion fudaQ = Quaternion.identity;
        /// <summary>左の襟の、紋の所</summary>
        Vector3 Eri(float mae = 0) { if (ov == null) return Vector3.zero; var r = ov.b.rig; var p = V(r.At(r.d.chest, new V3(-0.128f, 1.436f, 0.112f))); return p + (eye - p).normalized * mae; }
        void FudaTobu() { if (ov == null) return; var r = ov.b.rig; fudaT = 0; fudaP = Eri(); fudaV = Vector3.zero; fudaQ = Quaternion.LookRotation(V(r.G[r.d.chest] * new V3(0.37f, -0.38f, -0.85f)), V(r.G[r.d.chest] * V3.up)); }
        void FudaUgoku(float dt)
        {
            if (fudaT < 0) return; fudaT += dt; float t = fudaT; if (t > 2.0f) { fudaT = -1; return; } var o = V(w.o.Mae); var kaze = Vector3.Cross(o, Vector3.up) * 1.0f + Vector3.up * (0.42f + 0.42f * Mathf.Sin(t * 8)) + o * 0.30f; fudaV += (kaze * (1.1f * Mathf.Min(1, t / 0.22f)) - fudaV) * (1 - Mathf.Exp(-5 * dt)); fudaP += fudaV * dt;
        }
        void FudaKaku()
        {
            if (fudaT < 0) return; float g = fudaT * fudaT / (fudaT + 0.35f); var q = Quaternion.AngleAxis(-380 * g, Vector3.up) * Quaternion.AngleAxis(190 * g, V(w.o.Mae)) * fudaQ; var n = q * Vector3.back; var e = (eye - fudaP).normalized; float m = Vector3.Dot(n, e), a = 0.62f + 0.38f * Mathf.Abs(m); b.Quad(fudaP, q * Vector3.right * 0.037f, q * Vector3.up * 0.037f, T("bajji"), C32((m < 0 ? new Color(0.80f, 0.70f, 0.66f) : new Color(1.0f, 0.96f, 0.90f)) * a, 1, 1), 1);
        }

        // ---------- 動く灯 ----------
        /// <summary>外の、動く灯 4 つ：近い急所、しばらく光る物 2 つ、槍か機兵のため</summary>
        public void Akaru(float dt)
        {
            if (w.naka) { Tomosu(1, akari.Count > 0 ? 1 : 0, dt); return; } for (int i = 0; i < 4; i++) { Yoru.hiP[i] = new Vector4(0, -999, 0, 1); Yoru.hiC[i] = Vector4.zero; } Kyusho n = null; float best = 90 * 90; foreach (var q in w.kyu) if (q.on && !q.koware && q.id != "kikan") { float d = (V(q.C) - V(w.o.p)).sqrMagnitude; if (d < best) { best = d; n = q; } } if (n != null) { var p = V(n.C) + V(n.N) * 1.6f; float k = 0.42f + 0.40f * n.hiraku + 0.08f * Mathf.Sin(time * 3); Yoru.hiP[0] = new Vector4(p.x, p.y, p.z, 8 + 4 * n.hiraku); Yoru.hiC[0] = new Vector4(1.0f * k, 0.20f * k, 0.40f * k, 1); }
            Tomosu(1, 2, dt); if (w.yariT >= 0) { var p = V(w.yariP) + Vector3.up * 1.6f; float k = 2.2f * (1 - w.yariT / 2.6f); Yoru.hiP[3] = new Vector4(p.x, p.y, p.z, 10); Yoru.hiC[3] = new Vector4(k, k * 0.16f, k * 0.34f, 1); } else foreach (var h in w.tai.k) if (h.on && h.j == Kihei.J.Tame) { var p = Ro(h); float k = 1.0f * h.jt; Yoru.hiP[3] = new Vector4(p.x, p.y, p.z, 7); Yoru.hiC[3] = new Vector4(k, k * 0.2f, k * 0.4f, 1); break; }
        }
    }
}
