using System.Collections.Generic;
using UnityEngine;

namespace Hyakki
{
    /// <summary>放たれた矢。満の矢（tsuyoi）は、飛びながら曲げられる</summary>
    public sealed class Ya
    {
        public Vector3 p, d; public float v, life, tobi, roll; public bool tsuyoi, ikiteru = true, furui; public int ren, kyu; public readonly List<Vector3> o = new List<Vector3>(); readonly Transform g; readonly Game w; Vector2 pend; public Vector3 tomaru; public string owari = ""; public Queue<Mamono> nui; float oT, sute; public bool mitome;
        static Mesh katachi; static Material mat; public const float HAYA = 92, SOKU = 210;
        public Ya(Game w, Vector3 p, Vector3 d, bool tsuyoi, bool furui = false) { this.w = w; this.p = p; this.d = d.normalized; this.tsuyoi = tsuyoi; this.furui = furui; v = tsuyoi ? HAYA : SOKU; life = tsuyoi ? 7 : 2.4f; g = Kata(furui); o.Add(p); Okku(); }
        /// <summary>矢の形：細い柄と、やじりと、三枚の羽</summary>
        public static Transform Kata(bool furui)
        {
            if (katachi == null)
            {
                var P = new List<Vector3>(); var C = new List<Color>(); var T = new List<int>(); void Kan(float z0, float r0, float z1, float r1, Color c) { int b = P.Count; for (int i = 0; i < 8; i++) { float a = i * 0.7854f; P.Add(new Vector3(Mathf.Cos(a) * r0, Mathf.Sin(a) * r0, z0)); P.Add(new Vector3(Mathf.Cos(a) * r1, Mathf.Sin(a) * r1, z1)); C.Add(c); C.Add(c); } for (int i = 0; i < 8; i++) { int q = b + i * 2, n = b + (i + 1) % 8 * 2; T.Add(q); T.Add(n); T.Add(n + 1); T.Add(q); T.Add(n + 1); T.Add(q + 1); } }
                Kan(-0.50f, 0.008f, 0.38f, 0.008f, new Color(0.13f, 0.10f, 0.16f, 0)); Kan(0.36f, 0.012f, 0.40f, 0.012f, new Color(0.85f, 0.66f, 0.28f, 0)); Kan(0.38f, 0.022f, 0.42f, 0.030f, new Color(0.75f, 0.75f, 0.86f, 0)); Kan(0.42f, 0.030f, 0.56f, 0.0005f, new Color(0.9f, 0.88f, 1, 0.3f)); for (int i = 0; i < 3; i++) { float a = i * 2.0944f + 1.57f; var u = new Vector3(Mathf.Cos(a), Mathf.Sin(a), 0); int b = P.Count; P.Add(u * 0.008f + Vector3.forward * -0.24f); P.Add(u * 0.055f + Vector3.forward * -0.33f); P.Add(u * 0.055f + Vector3.forward * -0.47f); P.Add(u * 0.008f + Vector3.forward * -0.45f); for (int k = 0; k < 4; k++) C.Add(new Color(0.62f, 0.07f, 0.13f, 0)); T.Add(b); T.Add(b + 1); T.Add(b + 2); T.Add(b); T.Add(b + 2); T.Add(b + 3); } katachi = new Mesh { hideFlags = HideFlags.DontSave }; katachi.SetVertices(P); katachi.SetColors(C); katachi.SetTriangles(T, 0); katachi.RecalculateNormals();
            }
            if (mat == null) { mat = Hako.Mat("Toon"); mat.SetFloat("_Men", 0); mat.SetFloat("_Sen", 0); mat.SetFloat("_Akari", 1.25f); } var t = new GameObject("ya1") { hideFlags = HideFlags.DontSave }.transform; t.gameObject.AddComponent<MeshFilter>().sharedMesh = katachi; var r = t.gameObject.AddComponent<MeshRenderer>(); r.sharedMaterial = mat;
            if (furui) { var q = new GameObject("shirushi") { hideFlags = HideFlags.DontSave }.transform; q.SetParent(t, false); q.localPosition = new Vector3(0, 0.020f, -0.14f); var m = new Mesh { hideFlags = HideFlags.DontSave }; float a = 0.030f, b = 0.018f; m.vertices = new[] { new Vector3(-a, 0, -a), new Vector3(a, 0, -a), new Vector3(a, 0, a), new Vector3(-a, 0, a), new Vector3(-b, 0, -b), new Vector3(b, 0, -b), new Vector3(b, 0, b), new Vector3(-b, 0, b) }; m.triangles = new[] { 0, 5, 1, 0, 4, 5, 1, 6, 2, 1, 5, 6, 2, 7, 3, 2, 6, 7, 3, 4, 0, 3, 7, 4 }; var c = new Color(0.55f, 0.95f, 1.0f, 0.5f); m.colors = new[] { c, c, c, c, c, c, c, c }; m.RecalculateNormals(); q.gameObject.AddComponent<MeshFilter>().sharedMesh = m; q.gameObject.AddComponent<MeshRenderer>().sharedMaterial = mat; } return t;
        }
        public void Kesu() { if (g != null) Object.DestroyImmediate(g.gameObject); }
        public void Mageru(Vector2 q) { pend += q; pend = Vector2.ClampMagnitude(pend, 42); }
        public void Oku() { Okku(); } void Okku() { g.localPosition = p; g.localRotation = Quaternion.LookRotation(d, Mathf.Abs(d.y) > 0.98f ? Vector3.forward : Vector3.up) * Quaternion.Euler(0, 0, tobi * 9); g.localScale = Vector3.one * (tsuyoi ? 2.4f : 1.5f); }
        /// <summary>いま、いちばん向かいやすい急所</summary>
        public Mato Nerai(float deg, float far, out Vector3 c) { Mato best = null; float s = 1e9f; c = default; foreach (var m in w.mato) { if (!m.ikiteru || !m.Aki) continue; if (m is Mamono im && im.shu == Shu.Iwa && p.z < im.pos.z + 4) continue; /* 背の急所は、前からは引きよせない */ var q = m.Kyusho - p; float l = q.magnitude; if (l > far || l < 1) continue; float a = Vector3.Angle(d, q); if (a > deg) continue; float k = a * 3 + l * 0.25f; if (k < s) { s = k; best = m; c = m.Kyusho; } } return best; }
        public void Step(float dt, float yose)
        {
            if (!ikiteru) return; life -= dt; if (nui != null) Nuu(dt); else if (tsuyoi)
            {
                float max = 150 * dt; var q = Vector2.ClampMagnitude(pend, max); pend -= q; var r = Vector3.Cross(Vector3.up, d).normalized; var b = d; d = Quaternion.AngleAxis(q.x, Vector3.up) * d; d = Quaternion.AngleAxis(q.y, r) * d; if (Mathf.Abs(d.y) > 0.97f) d = b; roll = Mathf.Lerp(roll, Mathf.Clamp(-q.x / Mathf.Max(max, 1e-4f) * 38, -38, 38), M.K(6, dt));
                // 岩鬼を追いこした矢は、速さをおとし、背の正面へ小さくまわりこむ（むずかしい時は、手だけで）
                var us = Ushiro(); if (us != null) { var mae = Nerai(18, 90, out _); if (mae != null && mae != us) us = null; } mawari = Mathf.MoveTowards(mawari, us != null ? 1 : 0, dt * 6);
                if (us != null && yose > 20)
                {
                    var c = us.Kyusho; var qq = c - p; float yoko = new Vector2(qq.x, qq.y).magnitude; if (p.z - c.z < yoko * 0.8f) c += new Vector3(0, 0.15f * Mathf.Min(yoko, 20), Mathf.Min(yoko * 1.2f, 34)); var e = (c - p).normalized;
                    if (Vector3.Dot(d, e) < -0.9f) { if (muki == 0) muki = Mathf.Abs(pend.x + q.x) > 0.5f ? Mathf.Sign(pend.x + q.x) : p.x > us.pos.x ? -1 : 1; e = (e + new Vector3(muki * 0.6f, 0.25f, 0)).normalized; }
                    d = Vector3.RotateTowards(d, e, (yose > 40 ? 260 : 200) * (pend.magnitude > 3 ? 0.5f : 1) * Mathf.Deg2Rad * dt, 0); if (p.y < 4 && d.y < 0.06f) { d.y = 0.06f + (4 - p.y) * 0.05f; d.Normalize(); }
                }
                else muki = 0;
                if (yose > 0) { var m = Nerai(yose * 0.6f + 5, 120, out var c); if (m != null) { float k = pend.magnitude > 3 ? 0.35f : 1; d = Vector3.RotateTowards(d, (c - p).normalized, yose * k * Mathf.Deg2Rad * dt, 0); } }
            }
            // 海の面は、もぐらずに、かすめて飛ぶ
            if (tsuyoi && nui == null && !furui && p.z > 172 && p.y < 2.2f && d.y < 0) { d.y = Mathf.MoveTowards(d.y, 0.02f, dt * 5); d.Normalize(); if (p.y < 1.0f) { d.y = Mathf.Max(d.y, 0.03f); d.Normalize(); } if (M.R() < dt * 50) w.fx.Sibuki(new Vector3(p.x, 0, p.z), 0.5f); }
            float L = v * dt * (1 - 0.6f * mawari); int n = Mathf.Max(1, Mathf.CeilToInt(L / 3)); for (int i = 0; i < n && ikiteru; i++) { var a = p; var b = p + d * (L / n); Ataru(a, b); if (ikiteru) p = b; } tobi += L; oT += L; if (oT > 1.6f) { oT = 0; o.Insert(0, p); if (o.Count > 46) o.RemoveAt(46); } else if (o.Count > 0) o[0] = p; if (ikiteru && life <= 0) Owaru("tsukita"); Okku(); if (tsuyoi && M.R() < dt * 60) w.fx.Add(0, p + M.Ball(0.3f), M.Ball(1.2f), 0.9f, 0.16f, 0.02f, new Color(0.8f, 0.4f, 1.4f, 0));
        }
        float mawari, muki; /// <summary>追いこした、背に急所のある相手</summary>
        Mamono Ushiro() { foreach (var x in w.mato) { if (!(x is Mamono m) || !m.ikiteru || m.shu != Shu.Iwa) continue; var q = m.Kyusho - p; if (q.sqrMagnitude < 130 * 130 && p.z > m.pos.z + 4) return m; } return null; }
        void Nuu(float dt) { while (nui.Count > 0 && !nui.Peek().ikiteru) nui.Dequeue(); if (nui.Count == 0) { sute += dt; life = Mathf.Min(life, 0.5f); return; } life = 3; var c = nui.Peek().Kyusho; var q = c - p; float a = Vector3.Angle(d, q); d = Vector3.RotateTowards(d, q.normalized, Mathf.Lerp(7, 24, M.Ss(60, 10, q.magnitude)) * dt, 0).normalized; if (q.magnitude < 6) { p = c - d * 0.5f; } }
        void Ataru(Vector3 a, Vector3 b)
        {
            Mato m = null; Tama t = default; float best = 9; bool kyu = false; var e = b + d * 1.6f; foreach (var x in w.mato) { if (!x.ikiteru) continue; foreach (var q in x.tama) { float R = q.r + (q.k == 0 ? w.Amasa : 0.12f); float u = M.Near(a, q.k == 0 ? e : b, q.c, out float l); if (l > R) continue; if (nui != null && q.k != 0) continue; float s = q.k == 0 ? u - 2 : u; if (s < best) { best = s; m = x; t = q; kyu = q.k == 0; } } }
            if (m != null) { var at = kyu ? t.c : t.c + (a - t.c).normalized * t.r; p = at; if (kyu) kyu_(); bool nuku = m.Ataru(t, at, d, tsuyoi); if (nuku) { if (kyu) { ren++; life = Mathf.Min(life + 1.1f, 9); w.Nuita(this, m); } return; } Owaru(t.k == 2 ? "hajiku" : "sasaru"); return; }
            if (furui) { if (b.z > 470) Owaru("umi"); return; }
            if (b.y < 0.05f && b.z > 140) { w.fx.Sibuki(new Vector3(b.x, 0, b.z), 1.1f); w.ke.Hamon(b, 0.8f); w.Oto("mizu", b); Owaru("umi"); return; } if (b.z > 6 || Mathf.Abs(b.x) > 9) if (b.y < Keshiki.H(b.x, b.z)) { for (int i = 0; i < 10; i++) w.fx.Add(5, b, M.Ball(3) + Vector3.up * 3, 0.9f, 0.4f, 1.4f, new Color(0.32f, 0.28f, 0.36f, 0.5f), 4, 1); w.Oto("tsuchi", b); Owaru("tsuchi"); }
        }
        void kyu_() { kyu++; }
        public void Owaru(string s) { if (!ikiteru) return; ikiteru = false; owari = s; tomaru = p; }
        public void Draw(Fx fx) { bool mi = (p - w.camP).sqrMagnitude > 9; if (g.gameObject.activeSelf != mi) g.gameObject.SetActive(mi); float k = ikiteru ? 1 : 0.5f; var c = furui ? new Color(0.35f, 0.95f, 1.25f, 0) : new Color(0.72f, 0.28f, 1.35f, 0); if (tsuyoi) { fx.Tape(o, 0.46f, c * 0.55f * k); fx.Tape(o, 0.09f, new Color(1.0f, 0.8f, 1.3f, 0) * 0.8f * k, 5); } else fx.Tape(o, 0.34f, c * 0.8f * k); if (ikiteru) fx.Now(0, p + d * 0.4f, tsuyoi ? 0.9f : 0.5f, c * 0.5f); }
    }
}
