using System;
using System.Collections.Generic;
using UnityEngine;
using Random = UnityEngine.Random;

namespace Saiten
{
    /// <summary>光・けむり・水しぶき・火花・チョークの粉。粒（Part）を進めて、1 枚の Batch へ並べる。出来事ごとの出し方は FxKoto、チョークと急所の線は FxTen</summary>
    public sealed partial class Fx
    {
        struct Part { public Vector3 p, v, ax; public float s0, s1, rot, spin, t, life, drag, grav, k, over, wide, sui; public Color c; public Vector4 tile; public byte mode; }      // mode 0 正面 1 速さの向きにのびる 2 地面に寝る 3 水の柱（根もとが p、高さ wide） 4 面 ax にそう 5 たれ落ちる水の幕（上の端が p、長さ wide）
        /// <summary>しばらく光る灯（Yoru の動く灯を借りる）</summary>
        struct Akari { public Vector3 p; public Color c; public float r, t, life; }
        /// <summary>とび散る破片（Komono で描く）</summary>
        struct Hahen { public Vector3 p, v, ax; public Quaternion q; public float rot, t, life, s; public int id; }
        const int MAX = 1400; readonly Batch b; readonly Komono km; readonly Js tile; readonly Dictionary<string, Vector4> memo = new Dictionary<string, Vector4>(); readonly List<Part> part = new List<Part>(MAX); readonly List<Akari> akari = new List<Akari>(); readonly List<Hahen> hahen = new List<Hahen>(); readonly Sekai w; Vector3 R, U, F, eye; float time, pm = 700; readonly int[] kakera = new int[4]; readonly int boku; public KiheiView hv; public OtokoView ov;
        public static readonly Color SHIRO = new Color(0.93f, 0.96f, 1.0f), KURE = new Color(1.0f, 0.13f, 0.38f), KIN = new Color(1.0f, 0.80f, 0.42f), MURA = new Color(0.40f, 0.25f, 0.62f), AO = new Color(0.30f, 0.62f, 1.0f), HEI = new Color(0.42f, 1.0f, 0.86f), DAI = new Color(1.0f, 0.52f, 0.20f), YAMI = new Color(0.085f, 0.055f, 0.14f), KEMU = new Color(0.34f, 0.30f, 0.46f), YUGE = new Color(0.74f, 0.66f, 0.72f);
        /// <summary>水の色（夜は青白く、朝は桃色）</summary>
        Color Mizu { get { return Color.Lerp(new Color(0.62f, 0.76f, 1.0f), new Color(1.0f, 0.86f, 0.80f), w.ake); } }
        public Fx(Sekai w, Shader s, Pack p, Texture2D tex, Komono km)
        {
            this.w = w; this.km = km; tile = p.head["fx"]; var m = new Material(s) { name = "光", hideFlags = HideFlags.HideAndDontSave, renderQueue = 3000 }; m.SetTexture("_Tex", tex); m.SetFloat("_Src", 1); m.SetFloat("_Dst", 10); m.SetFloat("_Bias", -2); b = new Batch(9000, m); KataTsukuru(); boku = kakera[3];
        }
        void KataTsukuru()
        {
            Kata K(Action<Kata> g) { var k = new Kata(); g(k); k.Finish(30); return k; } for (int i = 0; i < 3; i++) { int s = i; kakera[i] = km.Oboeru(K(k => { var r = new Rnd((uint)(70 + s)); k.color = s == 1 ? Kyohei.Fuchi : Kyohei.Hagane; k.kind = new V3(s == 1 ? 2 : 0, 0, 0.3f); int f = k.t.Count; var q = new int[6]; for (int j = 0; j < 6; j++) { float a = j / 6f * Mt.TAU; q[j] = k.Point(new V3(MathF.Sin(a) * r.R(0.5f, 1), r.R(-0.10f, 0.10f), MathF.Cos(a) * r.R(0.35f, 0.8f)), 0, 0); } int t0 = k.Point(new V3(0, 0.22f, 0), 0, 0), t1 = k.Point(new V3(0, -0.18f, 0), 0, 0); for (int j = 0; j < 6; j++) { k.Tri(t0, q[j], q[(j + 1) % 6]); k.Tri(t1, q[(j + 1) % 6], q[j]); } k.Outward(f, V3.zero); })); }
            // チョーク：長さ 1、太さ 0.085。先は、少しへっている
            kakera[3] = km.Oboeru(K(k => { k.color = new C4(0.80f, 0.84f, 0.92f); k.kind = new V3(4, 1, 0); k.Tube(new[] { new V3(0, 0, 0), new V3(0, 0, 0.10f), new V3(0, 0, 0.92f), new V3(0, 0, 1) }, x => x < 0.12f ? 0.060f + x * 0.21f : x > 0.95f ? 0.072f : 0.085f, 8, 1); }));
        }
        Vector4 T(string n) { if (memo.TryGetValue(n, out var v)) return v; var a = tile[n]; v = a.Count < 4 ? new Vector4(0, 0, 0.01f, 0.01f) : new Vector4(a[0].Num, a[1].Num, a[2].Num, a[3].Num); memo[n] = v; return v; }
        static float Rn(float a, float b) { return Random.Range(a, b); } static Vector3 V(V3 v) { return new Vector3(v.x, v.y, v.z); } static Vector3 Dir(float y) { return new Vector3(Mathf.Sin(y), 0, Mathf.Cos(y)); }
        void Add(Part p) { if (part.Count < MAX) part.Add(p); }
        public void Clear() { part.Clear(); akari.Clear(); hahen.Clear(); TenKesu(); }

        // ---------- 粒の出し方 ----------
        void Puff(Vector3 p, Vector3 v, float s0, float s1, float life, Color c, float k, string t = "glow", float over = 0, float drag = 2, float grav = 0) { Add(new Part { p = p, v = v, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), over = over, drag = drag, grav = grav, rot = Rn(0, 6.28f), spin = Rn(-0.7f, 0.7f), wide = 1 }); }
        void Kira(Vector3 p, float s0, float s1, float life, Color c, float k, string t = "star") { Add(new Part { p = p, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), wide = 1 }); }
        void Hibana(Vector3 p, Vector3 v, float s, float life, Color c, float k, float grav = 9) { Add(new Part { p = p, v = v, s0 = s, s1 = s * 0.25f, life = life, c = c, k = k, tile = T("streak"), mode = 1, drag = 1.6f, grav = grav, wide = 1 }); }
        void Jimen(Vector3 p, float s0, float s1, float life, Color c, float k, string t, float over = 0) { Add(new Part { p = p + Vector3.up * 0.07f, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), mode = 2, over = over, rot = Rn(0, 6.28f), wide = 1 }); }
        void Men(Vector3 p, Vector3 n, float s0, float s1, float life, Color c, float k, string t, float over = 0) { Add(new Part { p = p + n * 0.09f, ax = n, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), mode = 4, over = over, rot = Rn(0, 6.28f), wide = 1 }); }
        void Kemuri(Vector3 p, Vector3 v, float s0, float s1, float life, Color c, float al = 0.9f) { Add(new Part { p = p, v = v, s0 = s0, s1 = s1, life = life, c = c, k = 1, tile = T("smoke" + Random.Range(0, 3)), over = al, drag = 1.8f, grav = -0.4f, rot = Rn(-0.5f, 0.5f), spin = Rn(-0.3f, 0.3f), wide = 1 }); }
        void Moya(Vector3 p, Vector3 v, float s0, float s1, float life, Color c, float al = 0.4f) { Add(new Part { p = p, v = v, s0 = s0, s1 = s1, life = life, c = c, k = 1, tile = T("mist" + Random.Range(0, 2)), over = al, drag = 1.2f, rot = Rn(0, 6.28f), spin = Rn(-0.15f, 0.15f), wide = 1 }); }
        void Hikaru(Vector3 p, Color c, float r, float life) { if (akari.Count > 6) akari.RemoveAt(0); akari.Add(new Akari { p = p, c = c, r = r, life = life }); }
        void Kakera(Vector3 p, int n, float power, float size, Vector3 d) { for (int i = 0; i < n && hahen.Count < 40; i++) hahen.Add(new Hahen { p = p + Random.insideUnitSphere * size, v = Random.onUnitSphere * Rn(0.5f, 1) * power + d * power * 0.7f + Vector3.up * power * 0.35f, ax = Random.onUnitSphere, q = Quaternion.AngleAxis(Rn(0, 360), Random.onUnitSphere), rot = Rn(3, 14), life = Rn(1.2f, 2.4f), s = size * Rn(0.5f, 1.3f), id = kakera[Random.Range(0, 3)] }); }
        /// <summary>チョークの粉</summary>
        void Kona(Vector3 p, Vector3 d, int n, float power, float size = 0.35f) { for (int i = 0; i < n; i++) Add(new Part { p = p + Random.insideUnitSphere * 0.1f, v = d * power * Rn(0.2f, 1) + Random.insideUnitSphere * power * 0.55f, s0 = size * Rn(0.5f, 1), s1 = size * Rn(1.6f, 3), life = Rn(0.35f, 0.9f), c = SHIRO, k = 0.95f, tile = T("mist" + (i & 1)), over = 0.75f, drag = 3.5f, grav = 0.8f, rot = Rn(0, 6), spin = Rn(-1, 1), wide = 1 }); for (int i = 0; i < n; i++) Hibana(p, d * power * Rn(0.4f, 1.4f) + Random.insideUnitSphere * power, 0.10f, Rn(0.2f, 0.45f), SHIRO, 1.4f, 12); }

        /// <summary>水の柱。r = 足もとの輪の半径、h = 高さ、n = 柱の数。巨人の蹄は r 6、h 12 ほど</summary>
        void Mizubashira(Vector3 p, float r, float h, int n, float power = 1)
        {
            p.y = Shima.SUI; var c = Mizu; float slow = Mathf.Sqrt(Mathf.Max(h, 0.3f) / 4); float a0 = Rn(0, 6.28f); for (int i = 0; i < n; i++) { float a = a0 + i * 6.2832f / n + Rn(-0.2f, 0.2f); var d = Dir(a); float hh = h * Rn(0.62f, 1.1f); Add(new Part { p = p + d * r * Rn(0.75f, 1.05f), v = d * (r * 0.42f / slow), s0 = hh * 0.62f, s1 = hh * 0.95f, wide = hh, life = Rn(0.85f, 1.15f) * (0.55f + 0.62f * slow), c = c, k = 1.02f, over = 0.94f, tile = T("mizu" + Random.Range(0, 3)), mode = 3, rot = (i & 1) * 2 - 1, drag = 0.7f }); }
            for (int i = 0; i < n * 5; i++) { var d = Dir(Rn(0, 6.28f)); float vy = Mathf.Sqrt(2 * 14 * h) * Rn(0.45f, 1.08f); Add(new Part { p = p + d * r * Rn(0.7f, 1.1f) + Vector3.up * 0.2f, v = d * Rn(0.5f, 2.6f) * r * 0.55f + Vector3.up * vy, s0 = Rn(0.022f, 0.055f) * Mathf.Max(h, 0.6f), s1 = 0.02f * h, life = Rn(0.9f, 1.8f) * slow, c = c, k = 1.1f, over = 0.95f, tile = T("shizuku"), grav = 14, drag = 0.12f, sui = 1, wide = 1 }); }
            Jimen(p, r * 1.6f, r * 5.2f, 1.5f * (0.6f + 0.5f * slow), c, 0.95f, "awa", 0.85f); Jimen(p, r * 1.2f, r * 3.4f, 1.1f * (0.6f + 0.5f * slow), c, 0.8f, "awa", 0.6f); if (h > 3) for (int i = 0; i < 5; i++) { var d = Dir(Rn(0, 6.28f)); Moya(p + d * r * Rn(0.3f, 1) + Vector3.up * h * Rn(0.05f, 0.35f), d * 2 + Vector3.up * Rn(0.5f, 2), h * 0.6f, h * 1.35f, Rn(1.6f, 2.8f), c * 0.44f, 0.42f); } Yoru.Hamon(p, power);
        }
        /// <summary>人の足もとの、小さなしぶき</summary>
        void Kosibuki(Vector3 p, int n, float up, float r = 0.25f) { p.y = Mathf.Max(p.y, Shima.SUI); var c = Mizu; for (int i = 0; i < n; i++) { var d = Dir(Rn(0, 6.28f)); Add(new Part { p = p + d * r * Rn(0.3f, 1), v = d * Rn(0.6f, 2.2f) + Vector3.up * Rn(0.5f, 1) * up, s0 = Rn(0.05f, 0.12f), s1 = 0.03f, life = Rn(0.3f, 0.6f), c = c, k = 1.15f, over = 0.9f, tile = T("shizuku"), grav = 12, drag = 0.4f, sui = 1, wide = 1 }); } }
        /// <summary>大きな爆発。r = 半径（m）</summary>
        void Baku(Vector3 p, float r, Color c, Vector3 d, int kake = 10)
        {
            Kira(p, r * 1.5f, r * 3.4f, 0.13f, SHIRO, 1.7f); Kira(p, r * 1.2f, r * 3.8f, 0.24f, c, 1.5f, "burst"); Kira(p, r * 0.8f, r * 5.2f, 0.42f, c, 1.2f, "ring"); Puff(p, Vector3.zero, r * 1.6f, r * 2.6f, 0.32f, c, 0.9f); for (int i = 0; i < 9; i++) { var q = Random.onUnitSphere; Kemuri(p + q * r * 0.4f, q * r * Rn(1.2f, 2.6f) + d * r + Vector3.up * r * 0.6f, r * 0.7f, r * Rn(1.5f, 2.3f), Rn(0.8f, 1.7f), i % 3 == 0 ? KEMU : YAMI, 0.92f); }
            for (int i = 0; i < 26; i++) Hibana(p, (Random.onUnitSphere + d * 0.8f) * r * Rn(3, 10), 0.22f * Mathf.Sqrt(r), Rn(0.35f, 0.95f), i % 3 == 0 ? KIN : c, 2.4f, 10); Kakera(p, kake, r * 7, 0.16f * r + 0.05f, d); Hikaru(p, c * 1.4f, r * 8, 0.5f);
        }
        void Yuge(Vector3 p, Vector3 d, int n, float power, float s) { for (int i = 0; i < n; i++) Moya(p + Random.insideUnitSphere * s * 0.4f, d * power * Rn(0.5f, 1.1f) + Random.insideUnitSphere * power * 0.18f, s * 0.7f, s * Rn(2.0f, 3.4f), Rn(0.6f, 1.5f), YUGE, 0.42f); }

        // ---------- 毎コマ ----------
        /// <summary>dt = 遊びの秒（止まっている間は 0）</summary>
        public void Tick(Camera cam, float dt)
        {
            time += dt; var tr = cam.transform; eye = tr.position; R = tr.right; U = tr.up; F = tr.forward; pm = Mathf.Max(200, cam.pixelHeight) / (2 * Mathf.Tan(cam.fieldOfView * Mathf.Deg2Rad / 2)); b.Begin(); Tsuzuku(dt); Ten(dt);
            for (int i = part.Count - 1; i >= 0; i--)
            {
                var p = part[i]; p.t += dt; if (p.t >= p.life) { part[i] = part[part.Count - 1]; part.RemoveAt(part.Count - 1); continue; } p.v *= Mathf.Exp(-p.drag * dt); p.v.y -= p.grav * dt; p.p += p.v * dt; p.rot += p.mode == 3 || p.mode == 5 ? 0 : p.spin * dt; if (p.sui > 0 && p.p.y < Shima.SUI && p.v.y < 0 && !w.naka) { if (p.s0 > 0.25f && p.sui < 2) { p.sui = 2; Jimen(p.p, p.s0, p.s0 * 5, 0.5f, p.c, 0.8f, "ringThin", 0.4f); } p.t = p.life; } part[i] = p;
                float u = p.t / p.life, e = 1 - (1 - u) * (1 - u), s = Mathf.Lerp(p.s0, p.s1, e), al = p.over > 0 ? Mathf.Min(1, (1 - u) * 2.4f) * Mathf.Min(1, p.t * 22) : (1 - u) * (1 - u) * 0.4f + (1 - u) * 0.6f; if (p.mode != 2 && p.mode != 4 && s > 0.2f) al *= Mathf.Clamp01(((p.p - eye).magnitude - 0.9f) / (1.4f + s)); if (p.sui > 0) s = Mathf.Min(s, (p.p - eye).magnitude * 0.020f); if (s > 0.9f && p.over > 0 && p.mode != 2 && p.mode != 4) al *= Mieru(p, s); Color32 C = new Color(Mathf.Clamp01(p.c.r * al), Mathf.Clamp01(p.c.g * al), Mathf.Clamp01(p.c.b * al), Mathf.Clamp01(p.over * al));
                switch (p.mode)
                {
                    case 1: { float l = p.v.magnitude; var d = l > 0.01f ? p.v / l : U; var sd = Vector3.Cross(d, p.p - eye).normalized; float wd = Mathf.Max(s * 0.20f, (p.p - eye).magnitude / pm * 1.1f); b.Quad(p.p, d * (s * (0.6f + l * 0.12f)), sd * wd, p.tile, C, p.k); break; }
                    case 2: { float cs = Mathf.Cos(p.rot) * s * 0.5f, sn = Mathf.Sin(p.rot) * s * 0.5f; b.Quad(p.p, new Vector3(cs, 0, sn), new Vector3(-sn, 0, cs), p.tile, C, p.k); break; }
                    case 3: { float up = Mathf.Sin(Mathf.Min(u * 0.86f + 0.10f, 1) * Mathf.PI); var rt = new Vector3(R.x, 0, R.z).normalized * (s * 0.5f * p.rot); var top = Vector3.up * (p.wide * up) + p.v * (0.35f * p.t + 0.1f); var o = p.p; o.y = Shima.SUI - 0.05f; b.Quad(o - rt, o - rt * 1.25f + top, o + rt * 1.25f + top, o + rt, p.tile, C, C, C, C, p.k); break; }
                    case 5: { var rt = new Vector3(R.x, 0, R.z).normalized * (s * 0.5f * p.rot); var dn = Vector3.down * (p.wide * (0.30f + 0.70f * e)); var t5 = p.tile; b.Quad(p.p + dn - rt * 1.15f, p.p - rt * 0.8f, p.p + rt * 0.8f, p.p + dn + rt * 1.15f, new Vector4(t5.x, t5.w, t5.z, t5.y), C, C, C, C, p.k); break; }
                    case 4: { var a = Vector3.Cross(p.ax, Mathf.Abs(p.ax.y) > 0.9f ? Vector3.right : Vector3.up).normalized; var c = Vector3.Cross(p.ax, a); float cs = Mathf.Cos(p.rot) * s * 0.5f, sn = Mathf.Sin(p.rot) * s * 0.5f; b.Quad(p.p, a * cs + c * sn, c * cs - a * sn, p.tile, C, p.k); break; }
                    case 0 when p.sui > 0: { float l = p.v.magnitude; var d = l > 0.3f ? p.v / l : U; var sd = Vector3.Cross(d, p.p - eye).normalized; b.Quad(p.p, sd * (s * 0.42f), d * (s * (0.5f + Mathf.Min(l * 0.028f, 0.55f))), p.tile, C, p.k); break; }      // しずく：飛ぶ向きにのびる
                    default: { float cs = Mathf.Cos(p.rot) * s * 0.5f, sn = Mathf.Sin(p.rot) * s * 0.5f; b.Quad(p.p, R * cs + U * sn, U * cs - R * sn, p.tile, C, p.k); break; }
                }
            }
            for (int i = hahen.Count - 1; i >= 0; i--) { var h = hahen[i]; h.t += dt; if (h.t > h.life) { hahen.RemoveAt(i); continue; } h.v += Vector3.down * (13 * dt); h.p += h.v * dt; h.q = Quaternion.AngleAxis(h.rot * dt * Mathf.Rad2Deg, h.ax) * h.q; if (!w.naka && h.p.y < Shima.SUI && h.v.y < 0) { Kosibuki(h.p, 3, 3); h.t = h.life; } hahen[i] = h; km.Oku(h.id, h.p, h.q, h.s * Mathf.Min(1, (h.life - h.t) * 4)); }
            b.End();
        }
        /// <summary>大きなしぶきと けむりを、うすくする割合。目と人のあいだに来た物は、人が見えるように。画面をおおうほど近い物は、白くつぶれないように</summary>
        float Mieru(in Part p, float s)
        {
            var c = p.p; if (p.mode == 3) c += Vector3.up * (p.wide * 0.4f); var h = V(w.o.Mune) - eye; float L = Mathf.Max(h.magnitude, 0.1f); h /= L; var q = c - eye; float t = Vector3.Dot(q, h), r = (q - h * t).magnitude, D = Mathf.Max(q.magnitude, 0.1f), k = t < L + s * 0.25f && t > -s ? Mathf.Lerp(0.14f, 1, Mathf.Clamp01((r - s * 0.22f - 0.5f) / (s * 0.40f + 1.2f))) : 1; return k * Mathf.Clamp(1.30f - Mathf.Max(s, p.mode == 3 ? p.wide : 0) / D * 0.62f, 0.22f, 1);
        }
        /// <summary>しばらく光る灯を、動く灯のあいた所（k 番から先）へ入れる</summary>
        public void Tomosu(int k, int n, float dt) { for (int i = akari.Count - 1; i >= 0; i--) { var a = akari[i]; a.t += dt; if (a.t > a.life) { akari.RemoveAt(i); continue; } akari[i] = a; } for (int j = 0; j < n && j < akari.Count; j++) { var a = akari[akari.Count - 1 - j]; float e = 1 - a.t / a.life; e *= e; Yoru.hiP[k + j] = new Vector4(a.p.x, a.p.y, a.p.z, a.r); Yoru.hiC[k + j] = new Vector4(a.c.r * e, a.c.g * e, a.c.b * e, 1); } }

        // ---------- 線と字 ----------
        /// <summary>画面の上で細くなりすぎない、線の太さ</summary>
        float Futo(Vector3 p, float w0, float px) { return Mathf.Max(w0, Vector3.Distance(p, eye) / pm * px); }
        static Color32 C32(Color c, float al, float over) { return new Color(Mathf.Clamp01(c.r * al), Mathf.Clamp01(c.g * al), Mathf.Clamp01(c.b * al), Mathf.Clamp01(over * al)); }
        /// <summary>カメラを向く帯。a から b まで。seg = 絵 1 枚ぶんの長さ（m）。x0・x1 = 全体のうち、描く所（0〜1）</summary>
        void Himo(Vector3 a, Vector3 c, float wd, Vector4 t, Color col, float al, float over, float k, float seg = 3, float px = 2.2f)
        {
            float L = (c - a).magnitude; if (L < 1e-3f || al <= 0) return; int n = Mathf.Clamp(Mathf.CeilToInt(L / seg), 1, 40); var d = (c - a) / L; var C = C32(col, al, over); Vector3 p0 = a, s0 = default; for (int i = 0; i <= n; i++) { var p = Vector3.Lerp(a, c, i / (float)n); var s = Vector3.Cross(d, p - eye).normalized * (Futo(p, wd, px) * 0.5f); if (i > 0) { float u0 = (i & 1) == 1 ? t.x : t.z, u1 = (i & 1) == 1 ? t.z : t.x; b.Quad(p0 - s0, p0 + s0, p + s, p - s, new Vector4(u0, t.y, u1, t.w), C, C, C, C, k); } p0 = p; s0 = s; }
        }
        readonly Vector3[] ore = new Vector3[128];
        /// <summary>折れ線（ore に n 点）。輪や、筆の線に使う</summary>
        void Oresen(int n, float wd, Vector4 t, Color col, float al, float over, float k, float seg = 3, float px = 2.2f)
        {
            if (n < 2 || al <= 0) return; var C = C32(col, al, over); float len = 0; Vector3 p0 = ore[0], s0 = default; for (int i = 0; i < n; i++)
            {
                var p = ore[i]; var d = (ore[Mathf.Min(i + 1, n - 1)] - ore[Mathf.Max(i - 1, 0)]).normalized; var s = Vector3.Cross(d, p - eye).normalized * (Futo(p, wd, px) * 0.5f); if (i > 0) { float l = (p - p0).magnitude, x0 = len / seg, x1 = (len + l) / seg; float Z(float x) { x = Mathf.Repeat(x, 2); return Mathf.Lerp(t.x, t.z, x < 1 ? x : 2 - x); } b.Quad(p0 - s0, p0 + s0, p + s, p - s, new Vector4(Z(x0), t.y, Z(x1), t.w), C, C, C, C, k); len += l; } p0 = p; s0 = s;
            }
        }
        /// <summary>チョークの字。0〜9 . m = x v を、カメラに向けて書く。s = 字の高さ（m）</summary>
        void Moji(string q, Vector3 p, float s, Color c, float al, float k = 1) { float wd = s * 0.73f, x = -(q.Length - 1) * 0.5f * wd * 0.86f; var C = C32(c, al, 0.92f); foreach (char ch in q) { string n = ch == '.' ? "np" : ch == '=' ? "ne" : "n" + ch; b.Quad(p + R * x, R * (wd * 0.5f), U * (s * 0.5f), T(n), C, k); x += wd * (ch == '.' ? 0.62f : 0.86f); } }
        void Ita(Vector3 p, float s, Color c, float al, float k, string t, float over = 0, float rot = 0) { float cs = Mathf.Cos(rot) * s * 0.5f, sn = Mathf.Sin(rot) * s * 0.5f; b.Quad(p, R * cs + U * sn, U * cs - R * sn, T(t), C32(c, al, over), k); }
        void ItaMen(Vector3 p, Vector3 n, float s, Color c, float al, float k, string t, float over = 0, float rot = 0) { var a = Vector3.Cross(n, Mathf.Abs(n.y) > 0.9f ? Vector3.right : Vector3.up).normalized; var d = Vector3.Cross(n, a); float cs = Mathf.Cos(rot) * s * 0.5f, sn = Mathf.Sin(rot) * s * 0.5f; b.Quad(p, a * cs + d * sn, d * cs - a * sn, T(t), C32(c, al, over), k); }
    }
}
