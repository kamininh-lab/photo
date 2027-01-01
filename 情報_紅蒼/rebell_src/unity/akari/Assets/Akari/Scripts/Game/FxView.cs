using System.Collections.Generic;
using UnityEngine;

namespace Akari
{
    /// <summary>光のつぶ・風のすじ・布のはしの雲・鳥・煙。毎コマ、1 枚の形にまとめて描く</summary>
    public sealed class FxView
    {
        readonly Mesh m; readonly Kata k = new Kata(); struct Tsubu { public Vector3 p, v; public float t, life, r; public Color c; public float omo; } readonly List<Tsubu> ts = new List<Tsubu>(); readonly Vector3[][] o = { new Vector3[40], new Vector3[40] }; int oN; float oT, kT; readonly Vector3[] kaze = new Vector3[46]; readonly System.Random ran = new System.Random(9); float R() { return (float)ran.NextDouble(); } Vector3 X, Y, org; Camera cam;
        // サシバの柱：秋の渡りの鳥が、上昇気流で輪をかく
        static readonly Vector3[] TORI = { new Vector3(25200, 560, 27500), new Vector3(23600, 620, 32800), new Vector3(27600, 560, 39800), new Vector3(33200, 520, 41800), new Vector3(38800, 480, 41500), new Vector3(45200, 430, 47600), new Vector3(49400, 420, 51000), new Vector3(55300, 380, 51800), new Vector3(31600, 560, 34600), new Vector3(41300, 480, 38200) };
        public bool Tori(Vector3 p) { foreach (var q in TORI) { float dx = p.x - q.x, dz = p.z - q.z; if (dx * dx + dz * dz < 420 * 420 && p.y < q.y + 380) return true; } return false; }
        public FxView(Shader s) { m = new Mesh { name = "fx", hideFlags = HideFlags.HideAndDontSave }; m.MarkDynamic(); Kata.Oku("光と風", m, new Material(s) { hideFlags = HideFlags.HideAndDontSave, renderQueue = 3030 }); for (int i = 0; i < kaze.Length; i++) kaze[i] = Vector3.one * 1e6f; }
        public float choY = 4; public void Keshi() { ts.Clear(); oN = 0; }
        public void Hana(Vector3 p, int n) { for (int i = 0; i < n && ts.Count < 700; i++) { var d = new Vector3(R() - 0.5f, R() * 0.9f, R() - 0.5f).normalized; ts.Add(new Tsubu { p = p + d * 3, v = d * (8 + 22 * R()), life = 1.0f + R(), r = 0.35f + 0.5f * R(), c = Color.Lerp(new Color(1, 0.72f, 0.32f), new Color(0.72f, 0.86f, 1), R()), omo = 6 }); } }
        void Maru(Vector3 p, float r, Color c, float kata = 0, float chi = 0) { var w = p - org; int q = k.Add(w - X * r - Y * r, default, c, -1, -1, kata, chi); k.Add(w - X * r + Y * r, default, c, -1, 1, kata, chi); k.Add(w + X * r + Y * r, default, c, 1, 1, kata, chi); k.Add(w + X * r - Y * r, default, c, 1, -1, kata, chi); k.Quad(q, q + 1, q + 2, q + 3); }
        void Suji(Vector3 a, Vector3 b, float w, Color ca, Color cb, float ua = -1, float ub = 1) { var e = cam.transform.position + org; var n = Vector3.Cross(b - a, e - a).normalized * w; int q = k.Add(a - n - org, default, ca, ua, -1, 1); k.Add(a + n - org, default, ca, ua, 1, 1); k.Add(b + n - org, default, cb, ub, 1, 1); k.Add(b - n - org, default, cb, ub, -1, 1); k.Quad(q, q + 1, q + 2, q + 3); }

        public void Tick(Butai b, float dt, Camera c)
        {
            cam = c; org = Tenki.org; X = c.transform.right; Y = c.transform.up; k.Clear(); var t = b.t; var e = c.transform.position + org; float y = Tenki.yoru; bool tobu = b.b == Butai.B.Tobu || b.b == Butai.B.Oriru;
            // 落ちる所の、月のしずく
            if (b.b == Butai.B.Ochiru) for (int i = 0; i < Butai.SHIZUKU; i++) if (b.Tama(i, out var p)) { float s = 1 + 0.12f * Mathf.Sin(Tenki.t * 5 + i); Maru(p, 5.2f * s, new Color(0.34f, 0.62f, 1, 0.85f)); Maru(p, 1.9f * s, new Color(1, 0.96f, 0.86f, 1)); Maru(p, 6.5f + Mathf.Repeat(Tenki.t * 3 + i, 1) * 2.5f, new Color(0.6f, 0.85f, 1, 0.5f), 4); }
            // 低く飛ぶと、二人からこぼれる光
            if (tobu && b.fude > 0.05f) { kT += dt * (26 + 30 * t.tatami) * b.fude; while (kT > 1) { kT--; if (ts.Count > 600) break; var s = new Vector3(R() - 0.5f, R() * 0.3f, R() - 0.5f); ts.Add(new Tsubu { p = t.p + s * 9 - t.Mae * t.v * dt * R(), v = t.Mae * t.v * 0.38f + s * 26 + Vector3.down * (20 + 20 * R()), life = 1.7f + 1.5f * R(), r = 0.09f + 0.17f * R(), c = R() < 0.55f ? new Color(1, 0.74f, 0.36f) : new Color(0.62f, 0.80f, 1), omo = 5 }); } }
            for (int i = ts.Count - 1; i >= 0; i--) { var q = ts[i]; q.t += dt; if (q.t > q.life) { ts[i] = ts[ts.Count - 1]; ts.RemoveAt(ts.Count - 1); continue; } q.v += (Vector3.down * q.omo - q.v * 0.5f) * dt; q.p += q.v * dt; ts[i] = q; float a = Mathf.Min(1, (q.life - q.t) * 1.6f) * Mathf.Min(1, q.t * 6) * (0.75f + 0.25f * Mathf.Sin(q.t * 19 + i)); float d = (q.p - e).magnitude; var col = q.c; col.a = a * Mathf.Clamp01((d - 9) / 9); Maru(q.p, Mathf.Max(q.r * 1.3f, d * 0.0017f), col); }
            // 布の両はしから、細くのびる雲
            if (tobu)
            {
                oT += dt; var L = b.nuno.t.localToWorldMatrix; float w = 4.2f * (1 - 0.3f * t.tatami); Vector3 Saki(int g) { return L.MultiplyPoint3x4(new Vector3((g * 2 - 1) * w, 4.0f - t.tatami * 0.8f, -1.9f)) + org; }
                if (oT > 0.028f || oN == 0) { oT = oN == 0 ? 0 : Mathf.Min(oT - 0.028f, 0.027f); for (int g = 0; g < 2; g++) { System.Array.Copy(o[g], 0, o[g], 1, 39); o[g][0] = Saki(g); } oN = Mathf.Min(40, oN + 1); }
                float ko = Mathf.Clamp01((t.v - 165) / 95) * 0.46f + 0.03f + Mathf.Abs(t.bank) * 0.15f, u0 = oT / 0.028f;
                for (int g = 0; g < 2; g++)
                {
                    // いまの布のはしから、おぼえた点へ。はしでは見えず、5 点ぶん離れるうちに、あらわれる（u = はしからの長さ。点は、コマの間にも少しずつ離れる）
                    var ic = Color.Lerp(g == 0 ? new Color(1, 0.62f, 0.55f) : new Color(0.60f, 0.78f, 1), Color.white, 0.45f); float Ko(float u, Vector3 p) { float x = Mathf.Clamp01(u / 5); return ko * x * x * (3 - 2 * x) * Mathf.Max(0, 1 - u / 39f) * Mathf.Clamp01(1.25f - Mathf.Abs(u - 6) * 0.03f) * Mathf.Clamp01(((p - e).magnitude - 2.5f) / 7); }
                    var p0 = Saki(g); float a0 = 0, n0 = 0; for (int i = 0; i < oN; i++) { var p1 = o[g][i]; float u = i + u0, a1 = Ko(u, p1); Suji(p0, p1, 0.05f + n0 * 0.007f, new Color(ic.r, ic.g, ic.b, a0), new Color(ic.r, ic.g, ic.b, a1), 0, 0); p0 = p1; a0 = a1; n0 = u; }
                }
            }
            else oN = 0;
            // 風のすじ
            if (tobu || b.b == Butai.B.Ochiru || b.b == Butai.B.Hiraku) { bool oc = b.b != Butai.B.Tobu && b.b != Butai.B.Oriru; var v = oc ? new Vector3(t.Mae.x * 20, -60, t.Mae.z * 20) : t.Mae * t.v + Vector3.up * t.vy; var vn = v.normalized; float ha = Mathf.Clamp01((v.magnitude - 200) / 110) * 0.34f + (oc ? 0.20f : 0.012f) + Mathf.Clamp01(t.ageru / 14) * 0.12f; var cc = Color.Lerp(new Color(1, 0.95f, 0.86f), new Color(0.62f, 0.72f, 1), y); for (int i = 0; i < kaze.Length; i++) { var d = kaze[i] - e; if (Vector3.Dot(d, vn) < -6 || d.magnitude > 130) { float a = R() * 6.283f, r = 7 + 30 * R(); var s = Vector3.Cross(vn, Mathf.Abs(vn.y) > 0.7f ? Vector3.forward : Vector3.up).normalized; var u = Vector3.Cross(s, vn); kaze[i] = e + vn * (30 + 90 * R()) + (s * Mathf.Cos(a) + u * Mathf.Sin(a)) * r; d = kaze[i] - e; } float l = 0.5f + v.magnitude * 0.018f; cc.a = ha * (0.4f + 0.6f * ((i * 37 % 10) / 10f)) * Mathf.Clamp01((110 - d.magnitude) / 40) * Mathf.Clamp01((d.magnitude - 9) / 14); float fu = 0.026f + 0.0008f * d.magnitude; var c0 = cc; c0.a = 0; Suji(kaze[i] - vn * l * 1.15f, kaze[i], fu, c0, cc); Suji(kaze[i], kaze[i] + vn * l * 1.15f, fu, cc, c0); } }      // 両はしは、すっと消える（写真の上の、ひっかききずに見えないように）
            // 鳥の柱
            foreach (var q in TORI) { var d0 = q - e; d0.y = 0; if (d0.sqrMagnitude > 6000f * 6000) continue; float yh = b.k.ch.Takasa(q.x, q.z); for (int i = 0; i < 16; i++) { float u = (i * 0.0625f + Tenki.t * 0.006f) % 1, a = Tenki.t * 0.34f + i * 2.4f, r = 70 + 60 * Mathf.Sin(i * 1.7f) + 40; var p = new Vector3(q.x + Mathf.Cos(a) * r, Mathf.Lerp(yh + 70, q.y + 260, u), q.z + Mathf.Sin(a) * r); var f = new Vector3(-Mathf.Sin(a), 0, Mathf.Cos(a)); var s = new Vector3(Mathf.Cos(a), 0.35f, Mathf.Sin(a)).normalized; float w = 1.5f, fl = Mathf.Sin(Tenki.t * 1.1f + i) > 0.7f ? Mathf.Sin(Tenki.t * 11 + i) * 0.5f : 0.22f; var col = new Color(0.16f, 0.12f, 0.11f, 1); void Ha(float g) { var z0 = p - org; int j = k.Add(z0 + f * 0.55f, default, col, 0, 0, 2, 1); k.Add(z0 - f * 0.45f, default, col, 0, 0, 2, 1); k.Add(z0 + s * g * w + Vector3.up * fl * w + f * 0.05f, default, col, 0, 0, 2, 1); k.Tri(j, j + 1, j + 2); var tip = z0 + s * g * w * 1.9f + Vector3.up * fl * w * 0.9f - f * 0.5f; int h = k.Add(tip, default, col, 0, 0, 2, 1); k.Tri(j, j + 2, h); k.Tri(j + 1, j + 2, h); } Ha(1); Ha(-1); var oo = p - org; int o2 = k.Add(oo - f * 0.3f, default, col, 0, 0, 2, 1); k.Add(oo - f * 1.25f + s * 0.28f, default, col, 0, 0, 2, 1); k.Add(oo - f * 1.25f - s * 0.28f, default, col, 0, 0, 2, 1); k.Tri(o2, o2 + 1, o2 + 2); } }
            // 灯りのもどった村の、夕げの煙
            if (b.b != Butai.B.Dai) for (int i = 0; i < b.k.s.mura.Count; i++) { if (b.muraT[i] < b.muraN[i] * 0.35f) continue; var q = b.k.s.mura[i]; var d = q.p - e; if (d.sqrMagnitude > 4500f * 4500) continue; int n = 1 + Mathf.Min(2, q.n / 200); for (int j = 0; j < n; j++) { float ang = j * 2.4f + i, rr = j == 0 ? 0 : q.r * 0.35f * (0.5f + 0.5f * Shiryo.R(i * 7 + j, 77)); var g = new Vector3(q.p.x + Mathf.Cos(ang) * rr, 0, q.p.z + Mathf.Sin(ang) * rr); g.y = b.k.ch.Takasa(g.x, g.z) + 6; for (int s = 0; s < 16; s++) { float u = (s / 16f + Tenki.t * 0.018f + j * 0.3f) % 1; float h = (1 - Mathf.Exp(-u * 2.6f)) * (46 + 16 * j); var col = Color.Lerp(new Color(0.86f, 0.80f, 0.78f), new Color(0.50f, 0.52f, 0.66f), y); col.a = 0.060f * Mathf.Sin(u * 3.14f) * Mathf.Clamp01(1.4f - d.magnitude / 3200); Maru(g + new Vector3(u * u * 120 + Mathf.Sin(u * 5 + j) * 3, h, u * u * 36), 1.6f + u * 11, col, 3, 1); } } }
            // 指笛の輪
            if (b.fueT < 1.6f && tobu) { float u = b.fueT; Maru(t.p, 6 + u * 90, new Color(0.85f, 0.95f, 1, 0.55f * (1 - u / 1.6f)), 4); }
            // 着地の目じるし：提灯の輪と、ほのかの灯り
            if (b.b >= Butai.B.Oriru || (tobu && (Butai.MATO - e).magnitude < 12000)) { float d = (Butai.MATO - e).magnitude; for (int i = 0; i < 24; i++) { float a = i * 0.2618f; var p = Butai.MATO + new Vector3(Mathf.Cos(a) * 14, 1.0f, Mathf.Sin(a) * 14); p.y = choY + 0.86f; float dp = (p - e).magnitude, s = Mathf.Max(0.24f, dp * 0.0021f) * (1 + 0.06f * Mathf.Sin(Tenki.t * 3 + i * 2)), kt = Mathf.Clamp01((dp - 30) / 90); Maru(p, s * Mathf.Lerp(2.6f, 1.7f, kt), new Color(1, 0.56f, 0.20f, Mathf.Lerp(0.30f, 0.75f, kt))); if (kt > 0) Maru(p, s * 0.5f, new Color(1, 0.88f, 0.62f, kt)); } var ho = b.honoka.localPosition + b.honoka.localRotation * new Vector3(-0.20f, 1.28f, -0.125f); float sh = Mathf.Max(0.12f, (ho - e).magnitude * 0.0026f); Maru(ho, sh * 3.4f, new Color(1, 0.62f, 0.25f, 0.55f)); Maru(ho, sh, new Color(1, 0.92f, 0.7f, 1)); }
            k.Make("fx", Kata.ZENBU, m);
        }
    }
}
