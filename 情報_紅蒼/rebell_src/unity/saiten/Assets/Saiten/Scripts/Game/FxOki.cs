using UnityEngine;
using Random = UnityEngine.Random;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>沖の物：帝国の船の灯と白波、海の下の影と紅い目、海から立ち上がる巨人からこぼれる水、夜明け前に返ってくる大波、町の、あの窓</summary>
    public sealed partial class Fx
    {
        /// <summary>海から出る時に、水柱を上げる所（巨人の休みの姿での場所）、足もとの輪、高さ</summary>
        struct Deru { public B b; public V3 p; public float r, h; public Deru(B b, float x, float y, float z, float r, float h) { this.b = b; p = new V3(x, y, z); this.r = r; this.h = h; } }
        static readonly Deru[] DERU = {
            new Deru(B.Yari, 14, 131, 11.6f, 1.5f, 9), new Deru(B.Kabuto, -11, 122, 0, 2.0f, 11), new Deru(B.Kabuto, 11, 122, 0, 2.0f, 11), new Deru(B.Kabuto, 0, 112, 4, 5, 15), new Deru(B.Mune, -15, 95, 0, 6, 20), new Deru(B.Mune, 15, 95, 0, 6, 20), new Deru(B.Atama, 0, 101, 45, 4, 18), new Deru(B.Atama, 0, 82, 62, 5, 17),
            new Deru(B.Kubi1, 0, 76, 28, 7, 22), new Deru(B.Dou, -17, 66, 6, 9, 25), new Deru(B.Dou, 17, 66, 6, 9, 25), new Deru(B.Dou, 0, 69, -30, 11, 25), new Deru(B.Dou, 0, 40, 29, 9, 20), new Deru(B.Dou, -14, 38, -22, 8, 17), new Deru(B.Dou, 14, 38, -22, 8, 17) };
        readonly float[] deta = new float[DERU.Length]; float okiT, hamonT, hikiT, nureT, sazaT = 99; Vector3 sazaP;
        void DetaKesu() { for (int i = 0; i < deta.Length; i++) deta[i] = -1; okiT = hamonT = 0; } void OkiKesu() { DetaKesu(); hikiT = nureT = 0; sazaT = 99; }
        /// <summary>たれ落ちる水の幕。p = 上の端、w = 幅、L = 長さ</summary>
        void Taki(Vector3 p, Vector3 v, float wd, float L, float life, float al = 0.9f) { Add(new Part { p = p, v = v, s0 = wd * 0.75f, s1 = wd * 1.35f, wide = L, life = life, c = Mizu, k = 1.02f, over = al, tile = T("mizu" + Random.Range(0, 3)), mode = 5, rot = Random.value < 0.5f ? 1 : -1, drag = 0.25f, grav = 9 }); }
        void Shizuku(Vector3 p, Vector3 v, float s, float life) { Add(new Part { p = p, v = v, s0 = s, s1 = s * 0.5f, life = life, c = Mizu, k = 1.1f, over = 0.95f, tile = T("shizuku"), grav = 11, drag = 0.12f, sui = 1, wide = 1 }); }
        void OkiTsuzuku(float dt)
        {
            if (w.fune.on) FuneNami(dt); var u = w.u; float z = u.shizumi; sazaT += dt; if (nureT > 0) Nureru(dt); if (z <= 0 && okiT <= 0 || w.naka) { if (z <= 0) return; } if (z > 138) { DetaKesu(); return; } okiT = z > 0 ? 4.5f : okiT - dt; if (okiT <= 0) { DetaKesu(); return; }
            // 出た所から、水柱。その後しばらく、水がたれる
            for (int i = 0; i < DERU.Length; i++)
            {
                var d = DERU[i]; var p = V(u.At(d.b, d.p)); if (deta[i] < 0) { if (p.y > Shima.SUI) { deta[i] = 0; var q = new Vector3(p.x, Shima.SUI, p.z); Mizubashira(q, d.r, d.h, 8 + (int)(d.r * 0.7f), 0.8f); } continue; }
                deta[i] += dt; float a = deta[i]; if (a > 4.2f || p.y < 2) continue; float kazu = (1 - a / 4.2f) * (2.2f + d.r * 0.9f); if (Random.value < dt * kazu) { var q = p + new Vector3(Rn(-1, 1) * d.r, Rn(-0.9f, 0.1f) * d.r * 0.7f, Rn(-1, 1) * d.r); Taki(q, Vector3.down * Rn(1, 5), d.r * Rn(0.35f, 0.8f), Mathf.Min(p.y, Rn(9, 24)), Rn(0.9f, 1.6f), 0.80f); } for (int j = 0; j < 2; j++) if (Random.value < dt * kazu * 6) Shizuku(p + Random.insideUnitSphere * d.r * 1.3f, new Vector3(Rn(-3, 3), Rn(-2, 2), Rn(-3, 3)), Rn(0.3f, 0.9f), Rn(1.2f, 2.4f));
            }
            // 足もとの、白くわき立つ海
            var m = new Vector3(u.pos.x, Shima.SUI, u.pos.z); hamonT -= dt; float ika = z > 0 ? 1 : Mathf.Clamp01(okiT / 4); if (hamonT <= 0) { hamonT = 0.42f; Yoru.Hamon(m + Random.insideUnitSphere * 16, 1.5f * ika); Jimen(m, 40, 96, 2.4f, Mizu, 0.55f * ika, "awa", 0.45f * ika); Jimen(m + Dir(u.yaw) * 22, 26, 62, 2.0f, Mizu, 0.6f * ika, "awa", 0.5f * ika); }
            if (Random.value < dt * 11 * ika) { var d = Dir(Rn(0, 6.28f)); Moya(m + d * Rn(14, 34) + Vector3.up * Rn(1, 6), d * Rn(1, 5) + Vector3.up * Rn(0.5f, 3), 11, Rn(20, 34), Rn(1.8f, 3.2f), Mizu * 0.42f, 0.34f * ika); } if (Random.value < dt * 16 * ika) { var d = Dir(Rn(0, 6.28f)); var q = m + d * Rn(16, 27); Mizubashira1(q, Rn(1.6f, 3.4f), Rn(4, 11)); }
        }
        /// <summary>波をかぶった体から、しばらく水がたれる</summary>
        void Nureru(float dt) { nureT -= dt; float k = Mathf.Min(1, nureT / 5); for (int i = 0; i < 2; i++) if (Random.value < dt * 9 * k) { var d = DERU[Random.Range(2, DERU.Length)]; var p = V(w.u.At(d.b, d.p)) + Random.insideUnitSphere * d.r * 0.8f; if (p.y > 4) Taki(p, Vector3.down * Rn(1, 4), d.r * Rn(0.25f, 0.6f), Mathf.Min(p.y, Rn(7, 20)), Rn(0.9f, 1.5f), 0.7f); } for (int i = 0; i < 3; i++) if (Random.value < dt * 34 * k) { var d = DERU[Random.Range(0, DERU.Length)]; Shizuku(V(w.u.At(d.b, d.p)) + Random.insideUnitSphere * d.r, new Vector3(Rn(-2, 2), Rn(-1, 2), Rn(-2, 2)), Rn(0.18f, 0.6f), Rn(1.2f, 2.2f)); } }
        /// <summary>高く、ゆっくり上がって落ちる、太い水の壁の一本</summary>
        void Hashira(Vector3 p, float h, float haba) { p.y = Shima.SUI; Add(new Part { p = p, v = new Vector3(Rn(-2, 2), 0, Rn(0, 2)), s0 = h * 0.52f * haba, s1 = h * 0.80f * haba, wide = h, life = Rn(3.0f, 4.2f), c = Mizu, k = 1.0f, over = 0.93f, tile = T("mizu" + Random.Range(0, 3)), mode = 3, rot = Random.value < 0.5f ? 1 : -1, drag = 0.7f }); }
        /// <summary>水柱を一本だけ</summary>
        void Mizubashira1(Vector3 p, float r, float h) { p.y = Shima.SUI; float slow = Mathf.Sqrt(Mathf.Max(h, 0.3f) / 4); Add(new Part { p = p, v = Dir(Rn(0, 6.28f)) * r * 0.3f, s0 = h * 0.62f, s1 = h * 0.95f, wide = h, life = Rn(0.85f, 1.15f) * (0.55f + 0.62f * slow), c = Mizu, k = 1.0f, over = 0.9f, tile = T("mizu" + Random.Range(0, 3)), mode = 3, rot = Random.value < 0.5f ? 1 : -1, drag = 0.7f }); }
        /// <summary>船の、舳先の波と、後ろへ引く白いすじ</summary>
        void FuneNami(float dt)
        {
            hikiT += dt * (0.8f + w.fune.Haya(0) * 0.55f); if (hikiT < 1) return; hikiT -= 1; for (int i = 0; i < Fune.KAZU; i++)
            {
                w.fune.Sugata(i, out var o, out var g); float v = w.fune.Haya(i); var P = V(o); P.y = Shima.SUI; var mae = V(g * V3.fwd); mae.y = 0; mae.Normalize(); var yo = Vector3.Cross(Vector3.up, mae); for (int s = -1; s <= 1; s += 2)
                {
                    var q = P + mae * (Fune.NAGA * 0.94f) + yo * (s * 1.6f); Add(new Part { p = q + Vector3.up * 0.12f, v = yo * (s * (0.9f + v * 0.22f)), s0 = 3.0f, s1 = 8 + v, life = 3.6f, c = Mizu, k = 0.9f, over = 0.5f, tile = T("mist" + Random.Range(0, 2)), mode = 2, rot = Rn(0, 6.28f), drag = 0.3f, wide = 1 }); var k = P - mae * (Fune.NAGA + 2) + yo * (s * Rn(1, 7)); Add(new Part { p = k + Vector3.up * 0.10f, v = yo * (s * 0.5f), s0 = 6, s1 = 13 + v * 0.8f, life = 5.5f, c = Mizu, k = 0.85f, over = 0.42f, tile = T("mist" + Random.Range(0, 2)), mode = 2, rot = Rn(0, 6.28f), wide = 1 });
                    if (v > 2.4f) { Mizubashira1(q - mae * 3 + yo * (s * 1.5f), 0.8f, 0.9f + v * 0.34f); for (int j = 0; j < 3; j++) Shizuku(q + Vector3.up * 0.4f, yo * (s * Rn(1, 4)) + Vector3.up * Rn(2, 3 + v * 0.5f) + mae * v * 0.6f, Rn(0.16f, 0.4f), 1.2f); }
                }
            }
        }
        /// <summary>絵の中で、すけも むらも無い一点（面を、まっさらに塗る時に使う）</summary>
        Vector4 Beta { get { var t = T("glow"); float x = (t.x + t.z) * 0.5f, y = (t.y + t.w) * 0.5f; return new Vector4(x, y, x, y); } }

        void OkiKaku()
        {
            if (w.fune.on && w.fune.hi > 0.01f) for (int i = 0; i < Fune.KAZU; i++) { w.fune.Sugata(i, out var o, out var g); float h = w.fune.hi; for (int s = -1; s <= 1; s++) { var p = V(o + g * new V3(s * 5, Fune.TAKE + 11.4f, -27)); Ita(p + (eye - p).normalized * 2, 9, KURE, 0.24f * h, 1, "glow"); } var q = V(o + g * new V3(0, Fune.TAKE + 26.5f, -34.3f)); Ita(q, 4.2f, KURE, 0.8f * h, 1.4f, "glow"); Ita(q, 2.0f, SHIRO, 0.5f * h, 1.4f, "star"); }
            // 海の下の、大きな影と、紅い目
            if (w.kage > 0.01f || w.sokoMe > 0.01f)
            {
                var m = V(w.u.pos); m.y = Shima.SUI + 0.16f; var f = Dir(w.u.yaw); var r = new Vector3(f.z, 0, -f.x); var t = T("shadow"); var C = C32(Color.black, 1, 0.86f * w.kage); void Kg(float x, float z, float wd, float L, float a = 1) { b.Quad(m + r * x + f * z, r * wd, f * L, t, C32(new Color(0.004f, 0.010f, 0.030f) * (0.86f * w.kage * a), 1, 0.86f * w.kage * a), 1); }
                Kg(0, -6, 33, 62); Kg(0, 46, 15, 34); Kg(-22, 0, 14, 26, 0.8f); Kg(21, 6, 12, 22, 0.8f); Kg(0, -50, 8, 26, 0.7f); float e = w.sokoMe * (0.86f + 0.14f * Mathf.Sin(time * 7)); for (int s = -1; s <= 1; s += 2) { var q = m + r * (s * 5.2f) + f * 10 + Vector3.up * 0.1f; b.Quad(q, r * 11, f * 11, T("glow"), C32(KURE, 0.75f * e, 0), 1.5f); b.Quad(q, r * 3.4f, f * 1.5f, T("glow"), C32(SHIRO, e, 0.1f), 1.6f); } b.Quad(m + f * 10, r * 40, f * 40, T("glow"), C32(KURE, 0.26f * e, 0), 1);
            }
            if (w.kaeri >= 0) OnamiKaku(); if (w.mado > 0.01f) MadoKaku();
            // 人の足もとまで来た、小さな波のふち
            if (sazaT < 4) { float u = sazaT / 4, al = Mathf.Min(1, sazaT * 2) * Mathf.Min(1, (1 - u) * 2.5f); for (int q = 0; q < 6; q++) { float z = Mathf.Lerp(-3.4f, 0.30f, 1 - (1 - u) * (1 - u)) - q * (0.07f + 0.13f * u); for (int i = 0; i < 90; i++) { float x = (i - 45) * 0.13f, zz = sazaP.z + z + 0.30f * Mathf.Sin(x * 1.1f + 0.6f + q * 0.22f) + 0.10f * Mathf.Sin(x * 2.9f + 1 + q * 1.3f) + 0.03f * Mathf.Sin(x * 11 + sazaT * 2), X = sazaP.x + x; ore[i] = new Vector3(X, Mathf.Max(Shima.SUI, Shima.Take(X, zz)) + 0.02f, zz); } Oresen(90, q == 0 ? 0.030f : 0.016f, q == 0 ? T("choku") : Hikarisuji, Mizu, al * (q == 0 ? 0.80f : 0.40f - q * 0.05f), q == 0 ? 0.6f : 0.2f, 1, 0.9f, 1.1f); } }
        }
        /// <summary>沖から返ってくる、横一列の大波。巨人の背に当たるまで</summary>
        void OnamiKaku()
        {
            const int M = 46; const float HABA = 250; float z = Mathf.Lerp(-118, w.u.pos.z - 24, w.kaeri), H = w.kaeriH * Mathf.Min(1, w.kaeri * 5 + 0.25f); var iro = Color.Lerp(new Color(0.045f, 0.095f, 0.205f), new Color(0.44f, 0.42f, 0.56f), w.ake); var aka = Color.Lerp(iro, Mizu, 0.45f); var be = Beta; Vector3 a0 = default, c0 = default; float h0 = 0; for (int k = 0; k <= M; k++)
            {
                float s = k / (float)M - 0.5f, yo = 1 - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.16f, 0.5f, Mathf.Abs(s))), h = H * yo * (0.84f + 0.16f * Mathf.Sin(k * 1.9f + time * 1.4f)); var a = new Vector3(w.u.pos.x + s * HABA, Shima.SUI - 0.1f, z - 60 * s * s + 1.6f * Mathf.Sin(s * 13 + time * 0.4f)); var c = a + Vector3.up * h + Vector3.forward * (h * 0.50f); if (k > 0)
                {
                    var us = C32(Ko(iro, Mizu, 0.20f), 0, 0); var ma = C32(Ko(iro, Mizu, 0.30f), 0.80f * yo, 0.80f * yo); b.Quad(a0 - Vector3.forward * (h0 * 5 + 3) + Vector3.up * 0.2f, c0, c, a - Vector3.forward * (h * 5 + 3) + Vector3.up * 0.2f, be, us, ma, ma, us, 1); var C0 = C32(iro * 0.55f, 1, 0.96f); var C1 = C32(iro, 1, 0.96f); b.Quad(a0 - Vector3.forward * 1.5f, c0, c, a - Vector3.forward * 1.5f, be, C0, C1, C1, C0, 1); var t = T("mizu" + k % 3); var ex = (c - c0) * 0.25f; float hh = (h + h0) * 0.30f + 0.3f; var mae = Vector3.forward; var W1 = C32(Mizu, 0.95f, 0.94f); b.Quad(c0 - ex - Vector3.up * hh * 0.45f, c0 - ex + Vector3.up * hh * 0.75f + mae * hh * 1.1f, c + ex + Vector3.up * hh * 0.75f + mae * hh * 1.1f, c + ex - Vector3.up * hh * 0.45f, (k & 1) == 0 ? t : new Vector4(t.z, t.y, t.x, t.w), W1, W1, W1, W1, 1);
                    var aw = C32(Mizu, 0.5f * yo, 0.45f * yo); var mm = T("mist" + (k & 1)); b.Quad(a0 + mae * 0.5f + Vector3.up * 0.15f, a0 + mae * (5 + h0) + Vector3.up * 0.15f, a + mae * (5 + h) + Vector3.up * 0.15f, a + mae * 0.5f + Vector3.up * 0.15f, mm, aw, aw, aw, aw, 1);
                }
                a0 = a; c0 = c; h0 = h;
            }
        }
        /// <summary>波が、巨人の背でくだける</summary>
        void Kudakeru()
        {
            var p = V(w.u.pos); for (int k = 0; k < 2; k++) for (int i = 0; i < 27; i++) { float x = (i / 26f - 0.5f) * 150 + Rn(-3, 3), h = (k == 0 ? Rn(54, 92) : Rn(26, 50)) * (1 - 0.0092f * Mathf.Abs(x)); Hashira(new Vector3(p.x + x, 0, p.z - 30 - 12 * k - Mathf.Abs(x) * 0.10f), h, Rn(0.8f, 1.25f)); } for (int i = 0; i < 5; i++) Yoru.Hamon(p + new Vector3((i - 2) * 16, 0, -30), 1.8f); for (int i = 0; i < 20; i++) Moya(p + new Vector3(Rn(-36, 36), Rn(6, 46), Rn(-38, -14)), new Vector3(Rn(-4, 4), Rn(1, 8), Rn(2, 9)), 14, Rn(26, 44), Rn(2.2f, 4.0f), Mizu * 0.5f, 0.36f);
            for (int i = 0; i < 170; i++) Shizuku(p + new Vector3(Rn(-60, 60), Rn(20, 84), Rn(-34, 6)), new Vector3(Rn(-9, 9), Rn(4, 24), Rn(4, 20)), Rn(0.4f, 1.3f), Rn(2.0f, 4.2f));
        }
        /// <summary>海を向いた家の、あの窓の灯</summary>
        void MadoKaku()
        {
            var p = V(Shima.MADO); var n = V(Shima.MADO_N); var x = Vector3.Cross(Vector3.up, n).normalized; float e = w.mado, d = (p - eye).magnitude; var be = Beta; var C = C32(new Color(1.0f, 0.80f, 0.50f), e, e); for (int s = -1; s <= 1; s += 2) b.Quad(p + n * 0.03f + x * (s * 0.37f), x * 0.34f, Vector3.up * 0.60f, be, C, 1.25f); Ita(p + n * 0.6f, Mathf.Max(4.6f, d * 0.030f), new Color(1.0f, 0.62f, 0.26f), 0.42f * e, 1, "glow"); var q = p + n * 5; q.y = Shima.Take(q.x, q.z) + 0.12f; b.Quad(q, x * 2.4f, n * 4.4f, T("glow"), C32(new Color(1.0f, 0.60f, 0.26f), 0.34f * e, 0), 1);
        }
    }
}
