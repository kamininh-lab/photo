using System.Collections.Generic;
using UnityEngine;

namespace Shio
{
    /// <summary>塔のしかけの形：泉、鏡、玉、月の足場、くずれる段、月の舟、光の段、鈴、振り子、潮吹き、帳、封じ石。青い月と、層ごとの色あい</summary>
    public sealed partial class RoomView
    {
        /// <summary>動く物ひとつ。fade = すかして消す分（あみ目）</summary>
        sealed class Mono { public Transform t; public MeshRenderer r; public float was = -1, k = -1, lit; public int i; }
        static readonly int VEIL = Shader.PropertyToID("_Veil"), TN = Shader.PropertyToID("_Tone"), HE = Shader.PropertyToID("_HeroP"), KP = Shader.PropertyToID("_KageP"), YU = Shader.PropertyToID("_Yuka"), KAKE = Shader.PropertyToID("_Kake"); readonly MaterialPropertyBlock mp = new MaterialPropertyBlock(), mq = new MaterialPropertyBlock();
        Transform seal, tsukiT; readonly List<Mono> steps = new List<Mono>(), cracks = new List<Mono>(), mirrors = new List<Mono>(), orbs = new List<Mono>(), bells = new List<Mono>(), swings = new List<Mono>(), jets = new List<Mono>(), veils = new List<Mono>(); float blue, castT = 9; string clipWas = "";
        /// <summary>青い月の光の強さ（0〜1）</summary>
        public float Blue { get { return blue; } }
        Mono Ugo(Transform t, int i = 0) { return new Mono { t = t, r = t.GetComponent<MeshRenderer>(), i = i }; }
        void Fade(Mono o, float v) { v = Mathf.Clamp01(v); bool on = v < 0.99f; if (o.t.gameObject.activeSelf != on) o.t.gameObject.SetActive(on); if (!on || Mathf.Abs(v - o.was) < 0.004f) return; o.was = v; mp.SetFloat(VEIL, v); o.r.SetPropertyBlock(mp); }
        /// <summary>月の面をもつ物：引く濃さ v と、月の欠け k（0 満月〜1 新月。鏡では、光がとどいているか）</summary>
        void Kakeru(Mono o, float v, float k) { v = Mathf.Clamp01(v); bool on = v < 0.99f; if (o.t.gameObject.activeSelf != on) o.t.gameObject.SetActive(on); if (!on || Mathf.Abs(v - o.was) < 0.004f && Mathf.Abs(k - o.k) < 0.004f) return; o.was = v; o.k = k; mq.SetFloat(VEIL, v); mq.SetFloat(KAKE, k); o.r.SetPropertyBlock(mq); }
        /// <summary>その場の、置き場所（u = 右まわり、v = 外）を向きつきで</summary>
        static Matrix4x4 On(Vector3 p, float deg) { return Matrix4x4.TRS(p, Quaternion.Euler(0, deg, 0), Vector3.one); }

        // ---- 動かない台 ----
        /// <summary>層の場の、しかけの台（泉・月鏡の台・玉の受け皿）</summary>
        void Shikake0(MeshKit k, int i)
        {
            var h = room.halls[i]; foreach (var s in room.springs) if (room.On(s, 1) == i)
                {   // 泉：青い月をためる所
                    var o = Hero.U(s); K(k, 0, 0, 0.3f, PALE); Lathe(k, o, new[] { P(1.80f, -0.05f), P(1.74f, 0.20f), P(1.48f, 0.23f), P(1.42f, 0.05f) }, 32); Men(k, o + Vector3.up * 0.055f, Vector3.right, Vector3.forward, 1.42f, 7, 0.5f, 0.10f, new Color(0.10f, 0.28f, 0.70f, 0), 32); K(k, 0, 1.1f, 0.12f, STONE); Lathe(k, o, new[] { P(1.79f, 0.09f), P(1.775f, 0.13f) }, 32);
                    for (int j = 0; j < 4; j++) { k.at = On(o, h.dir + 45 + j * 90); Crest(k, new Vector3(0, 0.62f, 1.72f), 0.42f, 0.07f, 1.3f, 0.2f, 0, 10); } k.at = Matrix4x4.identity;
                }
            if (i == 2) foreach (var s in room.sockets)
                {   // 玉の受け皿。うしろに、大きな三日月
                    var o = Hero.U(s); var d = s - h.c; float yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; K(k, 0, 0, 0.3f, PALE); Lathe(k, o, new[] { P(1.58f, -0.05f), P(1.50f, 0.12f), P(1.10f, 0.13f), P(0.95f, 0.045f) }, 32); K(k, 0, 0.22f, 0.12f, new Color(0.10f, 0.20f, 0.52f, 0)); Lathe(k, o, new[] { P(0.95f, 0.048f), P(0.60f, 0.048f) }, 32); K(k, 0, 0.9f, 0.12f, STONE); Lathe(k, o, new[] { P(0.60f, 0.048f), P(0.56f, 0.048f) }, 32); K(k, 0, 0.10f, 0.12f, new Color(0.06f, 0.12f, 0.40f, 0)); Lathe(k, o, new[] { P(0.56f, 0.048f), P(0.01f, 0.048f) }, 32); k.at = On(o, yaw); Crest(k, new Vector3(0, 1.85f, 1.85f), 1.25f, 0.15f, 1.15f, 0.4f, 0, 22); K(k, 1, 0, 0.6f, STONE); Box(k, new Vector3(0, 0.32f, 1.85f), new Vector3(0.5f, 0.36f, 0.26f), 0.06f); k.at = Matrix4x4.identity;
                }
            if (i == 3)
            {   // 月鏡：光の元（水晶）、的（壁の、とじた月の目）、鏡の台
                var o = Hero.U(room.source); o.y = h.c.y; K(k, 1, 0, 0.2f, DARK); Lathe(k, o, new[] { P(0.80f, 0), P(0.74f, 0.26f), P(0.42f, 0.32f), P(0.30f, 0.72f), P(0.46f, 0.78f), P(0.01f, 0.80f) }, 10); Gem(k, o + Vector3.up * 1.10f, 0.28f, 0.40f, 1.7f); k.at = On(o, Mathf.Atan2(room.ray.x, room.ray.z) * Mathf.Rad2Deg + 180); Crest(k, new Vector3(0, 1.12f, 0.12f), 0.62f, 0.10f, 0.8f, 0.2f, 0, 14);
                o = Hero.U(room.eye); k.at = On(new Vector3(o.x, h.c.y, o.z), h.dir); K(k, 0, 0, 0.4f, PALE); Box(k, new Vector3(0, 0.30f, -0.15f), new Vector3(0.95f, 0.34f, 0.40f), 0.05f); foreach (int e in new[] { -1, 1 }) { K(k, 1, 0, 0.4f, STONE); Box(k, new Vector3(e * 1.05f, 1.25f, -0.25f), new Vector3(0.20f, 1.25f, 0.30f), 0.04f); } K(k, 0, 0, 0.3f, PALE); Box(k, new Vector3(0, 2.58f, -0.25f), new Vector3(1.40f, 0.12f, 0.40f), 0.05f, true); K(k, 0, 0.25f, 0.3f, new Color(0.08f, 0.12f, 0.42f, 0)); Box(k, new Vector3(0, 1.45f, -0.35f), new Vector3(0.85f, 1.0f, 0.05f)); Crest(k, new Vector3(0, 1.12f, -0.02f), 0.55f, 0.09f, 1.0f, 0.2f, 0, 14);
                foreach (var m in room.mirrors) { o = Hero.U(m.p); k.at = Matrix4x4.identity; K(k, 1, 0, 0.3f, STONE); Lathe(k, o, new[] { P(0.74f, 0), P(0.70f, 0.22f), P(0.54f, 0.26f), P(0.01f, 0.27f) }, 18); for (int j = 0; j < 8; j++) { k.at = On(o, h.dir + j * 45); K(k, 0, 0.9f, 0.15f, STONE); Box(k, new Vector3(0, 0.02f, 1.0f), new Vector3(0.03f, 0.03f, 0.14f)); } }
                k.at = Matrix4x4.identity;
            }
        }
        /// <summary>壁からのびて、物をつるす腕。o = つり元</summary>
        void Ude(MeshKit k, Vector3 o, float thick, float seed)
        {
            float deg = Mathf.Atan2(o.x, o.z) * Mathf.Rad2Deg, l = new Vector2(o.x, o.z).magnitude, co = Core(o.y - 2.4f); K(k, 3, 0, seed, SHELL); k.Tube(new[] { C(deg, co - 0.4f, o.y - 2.6f), C(deg, Mathf.Lerp(co, l, 0.30f), o.y - 0.7f), C(deg, Mathf.Lerp(co, l, 0.72f), o.y + 0.42f), C(deg, l + 0.10f, o.y + 0.28f), C(deg, l + 0.42f, o.y - 0.22f) }, v => thick * (1 - 0.72f * v), 8);
            K(k, 0, 1.2f, 0.12f, STONE); k.Ball(C(deg, l + 0.42f, o.y - 0.24f), Vector3.one * thick * 0.5f, 8, 6); K(k, 0, 0, seed, PALE); k.at = Wall(deg, co - 0.05f, o.y - 2.55f); Box(k, Vector3.zero, new Vector3(thick * 2.2f, thick * 2.8f, 0.22f), 0.05f, true); k.at = Matrix4x4.identity;
        }
        void Tsurushi(MeshKit k, int a) { foreach (var b in room.bells) if (b.a == a) Ude(k, Hero.U(b.p) + Vector3.up * b.len, 0.26f, (b.id * 0.31f) % 1); foreach (var q in room.swings) if (q.a == a) Ude(k, Hero.U(q.piv), 0.40f, 0.6f); }

        // ---- 動く物 ----
        void Live()
        {
            foreach (var s in room.slabs) if (s.kind >= 1 && s.kind <= 4 || s.kind >= 8) Dan(s);
            foreach (var b in room.bells) { to = group[b.a].transform; var k = new MeshKit(); K(k, 0, 0, 0.3f, PALE); { float g = (b.len - 0.5f) * 0.5f; Box(k, new Vector3(0, 0.05f - g, 0), new Vector3(0.018f, g, 0.018f)); } Suzu(k, new Vector3(0, -b.len, 0), 0.46f); var t = Put("Suzu", k.Build("suzu", true), stone); t.localPosition = Hero.U(b.p) + Vector3.up * b.len; bells.Add(Ugo(t, b.id)); }
            foreach (var q in room.swings) { to = group[q.a].transform; var k = new MeshKit(); K(k, 0, 0, 0.3f, PALE); k.Tube(new[] { Vector3.zero, new Vector3(0, -q.len * 0.45f, 0), new Vector3(0, -q.len + 1.05f, 0) }, v => 0.07f, 6); foreach (float y in new[] { 0.3f, 0.55f, 0.78f }) { K(k, 0, 1.0f, 0.12f, STONE); k.Ball(new Vector3(0, -q.len * y, 0), Vector3.one * 0.13f, 8, 6); } Crest(k, new Vector3(0, -q.len + 0.10f, 0), 1.25f, 0.12f, 1.6f, 0.75f, 0, 26); Crest(k, new Vector3(0, -q.len + 0.42f, 0), 0.62f, 0.10f, 1.2f, 0.3f, 0, 14); var t = Put("Furiko", k.Build("furiko", true), stone); t.localPosition = Hero.U(q.piv); swings.Add(Ugo(t)); }
            foreach (var j in room.jets)
            {   // 潮の柱：まわりを上へ走る、水の帯
                to = group[j.a].transform; var k = new MeshKit(); for (int L = 0; L < 2; L++) for (int i = 0; i < 9; i++) { float a = i * 40 + L * 20, rr = j.r * (L == 0 ? 0.78f : 0.42f), w = j.r * 0.46f, H = j.h * (L == 0 ? 0.86f : 1); k.at = Matrix4x4.Rotate(Quaternion.Euler(0, a, 0)); int o = k.Count, n = 10; for (int v = 0; v <= n; v++) for (int e = 0; e < 2; e++) { float y = (float)v / n, fl = 1 + 0.35f * y * y; K(k, 0, 1, (i * 0.37f + L * 0.2f) % 1, new Color(1, 1, 1, (L == 0 ? 0.70f : 0.95f) * Mathf.Clamp01((1 - y) * 3.0f))); k.Point(new Vector3((e * 2 - 1) * w, y * H, rr * fl), new Vector2(e, y * H)); } for (int v = 0; v < n; v++) { int p = o + v * 2; k.Quad(p, p + 1, p + 3, p + 2); } } k.at = Matrix4x4.identity; var t = Put("Shio", k.Build("shio", true), falls); t.localPosition = Hero.U(j.p); jets.Add(Ugo(t, j.id)); t.gameObject.SetActive(false);
            }
            for (int i = 0; i < 6; i++) { to = group[i].transform; var t = Put("Tobari", Tobari(room.halls[i]), veil); t.localPosition = Hero.U(room.halls[i].c); veils.Add(Ugo(t, i)); }
            to = group[3].transform; foreach (var m in room.mirrors)
            {   // 鏡：三日月のわくに、うすい月の板
                var k = new MeshKit(); Crest(k, new Vector3(0, 1.25f, 0), 0.88f, 0.09f, 0.8f, 0.3f); K(k, 0, 0, 0.4f, PALE); Box(k, new Vector3(0, 0.36f, 0), new Vector3(0.16f, 0.12f, 0.12f), 0.02f); foreach (int s in new[] { -1, 1 }) Men(k, new Vector3(0, 1.32f, s * 0.03f), new Vector3(-s, 0, 0), Vector3.up, 0.60f, 6, 0.35f, 0.05f, new Color(0.40f, 0.62f, 1.0f, 0), 28); K(k, 0, 0, 0.6f, DARK); for (int i = 0; i < 24; i++) { float a = i * 15 * Mathf.Deg2Rad; k.at = Matrix4x4.TRS(new Vector3(Mathf.Sin(a) * 0.63f, 1.32f + Mathf.Cos(a) * 0.63f, 0), Quaternion.Euler(0, 0, -i * 15), Vector3.one); Box(k, Vector3.zero, new Vector3(0.085f, 0.04f, 0.06f)); } k.at = Matrix4x4.identity; var t = Put("Mirror", k.Build("mirror", true), stone); t.localPosition = Hero.U(m.p); mirrors.Add(Ugo(t));
            }
            to = group[2].transform; foreach (var o in room.orbs) { var k = new MeshKit(); K(k, 0, 0.32f, 0.08f, new Color(0.34f, 0.54f, 0.95f, 0)); k.Ball(Vector3.zero, Vector3.one * 0.55f, 24, 14); K(k, 0, 1.7f, 0.15f, PALE); foreach (int e in new[] { 0, 1 }) { k.at = Matrix4x4.Rotate(Quaternion.Euler(e * 90, e * 40, 0)); Lathe(k, Vector3.zero, new[] { P(0.555f, -0.035f), P(0.565f, 0.035f) }, 28); } k.at = Matrix4x4.identity; orbs.Add(Ugo(Put("Orb", k.Build("orb"), stone))); }
            { to = group[0].transform; var k = new MeshKit(); Gem(k, new Vector3(0, 1.25f, 0), 0.55f, 1.30f, 0.75f); for (int i = 0; i < 6; i++) { float a = i * 60 * Mathf.Deg2Rad; k.at = Matrix4x4.TRS(new Vector3(Mathf.Sin(a) * 0.62f, 0.45f, Mathf.Cos(a) * 0.35f), Quaternion.Euler(Mathf.Cos(a) * 24, 0, -Mathf.Sin(a) * 30), Vector3.one); Gem(k, Vector3.zero, 0.24f, 0.62f + 0.3f * Mathx.Hash(i, 1, 2), 0.5f, 5); } k.at = Matrix4x4.identity; seal = Put("Seal", k.Build("seal", true), stone); seal.localPosition = Hero.U(room.seal); }
            { to = root.transform; var k = new MeshKit(); K(k, 0, 0, 0, Color.white); int o = k.Count; for (int j = 0; j < 4; j++) { var e = new Vector2(((j & 1) * 2 - 1) * 3.6f, ((j >> 1) * 2 - 1) * 1.15f); k.Point(new Vector3(e.x, e.y, 0), e); } k.Quad(o, o + 2, o + 3, o + 1); tsukiT = Put("BlueMoon", k.Build("bluemoon"), tsuki); tsukiT.gameObject.SetActive(false); }
        }
        /// <summary>乗る段。1 月の足場（青いガラス） 2 くずれる段（ひびの入った、うすい石） 3 月の舟 4 光の段（すみれのガラス）</summary>
        void Dan(Room.Slab s)
        {
            to = s.a < 0 ? root.transform : group[s.a].transform; var k = new MeshKit(); float r = s.r, sd = Mathx.Hash(s.id, 2, 5); if (s.kind == 2)
            {   // かけらを、すきまをあけて並べる
                int n = 7; for (int i = 0; i < n; i++) { float a0 = (i + 0.06f + 0.18f * Mathx.Hash(i, s.id, 1)) / n * Mathf.PI * 2, a1 = (i + 0.94f + 0.18f * Mathx.Hash(i + 1, s.id, 1)) / n * Mathf.PI * 2, dy = -0.05f * Mathx.Hash(i, s.id, 2), th = 0.24f + 0.22f * Mathx.Hash(i, s.id, 3); K(k, 0, 0, sd, Mix(new Color(0.40f, 0.33f, 0.60f, 0.35f), STONE, 0.6f * Mathx.Hash(i, s.id, 4))); Vector3 D(float a, float q, float y) { return new Vector3(Mathf.Sin(a) * q, y, Mathf.Cos(a) * q); } int o = k.Count, m = 4; for (int e = 0; e <= m; e++) { float a = Mathf.Lerp(a0, a1, (float)e / m), q = r * (0.97f + 0.06f * Mathx.Hash(i * 5 + e, s.id, 5)); var A = D(a, q, dy); k.Point(D(a, 0.10f * r, dy), new Vector2(0, 0)); k.Point(A, new Vector2(A.x, A.z)); } for (int e = 0; e < m; e++) { int p = o + e * 2; k.Quad(p, p + 1, p + 3, p + 2); } o = k.Count; for (int e = 0; e <= m; e++) { float a = Mathf.Lerp(a0, a1, (float)e / m), q = r * (0.97f + 0.06f * Mathx.Hash(i * 5 + e, s.id, 5)); k.Point(D(a, q * 0.80f, dy - th), new Vector2(a * r, -th)); k.Point(D(a, q, dy), new Vector2(a * r, 0)); } for (int e = 0; e < m; e++) { int p = o + e * 2; k.Quad(p, p + 2, p + 3, p + 1); } o = k.Count; for (int e = 0; e <= m; e++) { float a = Mathf.Lerp(a0, a1, (float)e / m); k.Point(D(a, 0.10f * r, dy - th * 1.6f), Vector2.zero); k.Point(D(a, r * 0.80f, dy - th), Vector2.zero); } for (int e = 0; e < m; e++) { int p = o + e * 2; k.Quad(p, p + 2, p + 3, p + 1); } foreach (float a in new[] { a0, a1 }) { o = k.Count; k.Point(D(a, 0.10f * r, dy), Vector2.zero); k.Point(D(a, r * 0.97f, dy), Vector2.right); k.Point(D(a, r * 0.78f, dy - th), Vector2.one); k.Point(D(a, 0.10f * r, dy - th * 1.6f), Vector2.up); if (a == a0) k.Quad(o, o + 1, o + 2, o + 3); else k.Quad(o, o + 3, o + 2, o + 1); } }
                var c = new MeshKit(); K(c, 0, 1.5f, 0.85f, STONE); Lathe(c, Vector3.zero, new[] { P(r * 0.93f, -0.09f), P(0.01f, -0.09f) }, 20); var q0 = Put("Kuzure", k.Build("kuzure", true), stone); to = q0; var h = Put("Hibi", c.Build("hibi"), stone); q0.localPosition = Hero.U(s.p0); steps.Add(Ugo(q0, s.id)); cracks.Add(Ugo(h, s.id)); return;
            }
            if (s.kind == 8) { Asi(k, r); var q = Put("Asi", k.Build("asi", true), stone); q.localPosition = Hero.U(s.p); steps.Add(Ugo(q, s.id)); return; }
            bool vio = s.kind == 4, hot = s.kind == 9; float hue = vio ? 0.75f : hot ? 0.05f : 0.10f; var body = vio ? new Color(0.46f, 0.32f, 0.92f, 0) : hot ? new Color(0.62f, 0.60f, 0.72f, 0) : new Color(0.26f, 0.48f, 0.95f, 0); K(k, 0, 0.35f, hue, body); Lathe(k, Vector3.zero, new[] { P(0.02f, -0.75f), P(r * 0.55f, -0.38f), P(r * 0.94f, -0.12f), P(r, -0.03f) }, vio ? 6 : 12); K(k, 0, 1.0f, hue, PALE); Lathe(k, Vector3.zero, new[] { P(r, -0.03f), P(r * 0.93f, 0) }, 28); Men(k, Vector3.zero, Vector3.right, Vector3.forward, r * 0.93f, 5, 0.42f, hue, vio ? new Color(0.52f, 0.38f, 1.0f, 0) : hot ? new Color(0.72f, 0.70f, 0.80f, 0) : new Color(0.30f, 0.55f, 1.0f, 0), 28);
            if (s.kind == 3) { k = new MeshKit(); K(k, 0, 0, 0.4f, PALE); Lathe(k, Vector3.zero, new[] { P(0.02f, -0.34f), P(r * 0.80f, -0.24f), P(r * 1.0f, -0.08f), P(r * 1.0f, 0), P(r * 0.90f, 0) }, 24); K(k, 0, 0.9f, 0.14f, STONE); Lathe(k, Vector3.zero, new[] { P(r * 0.90f, 0), P(r * 0.85f, 0) }, 24); K(k, 1, 0, 0.3f, STONE); Lathe(k, Vector3.zero, new[] { P(r * 0.85f, 0), P(0.01f, 0) }, 24); Crest(k, new Vector3(0, 0.62f, 0), 1.72f, 0.20f, 1.2f, 0.2f, 0, 28); }      // 月の舟：両はしが、三日月に反る
            var t = Put("Step", k.Build("step", true), stone); t.localPosition = Hero.U(s.p); steps.Add(Ugo(t, s.id));
        }
        /// <summary>足もとに置く、満月の輪。月の面と、刃の輪</summary>
        static void Asi(MeshKit k, float r) { K(k, 0, 1.3f, 0.10f, PALE); Lathe(k, Vector3.zero, new[] { P(r * 0.93f, -0.06f), P(r * 1.02f, -0.045f), P(r * 1.10f, -0.01f), P(r * 1.02f, 0.015f), P(r * 0.93f, 0) }, 40); Men(k, Vector3.zero, Vector3.right, Vector3.forward, r * 0.93f, 5, 0.62f, 0.08f, new Color(0.46f, 0.68f, 1.0f, 0), 40); K(k, 0, 0.5f, 0.10f, new Color(0.26f, 0.48f, 0.95f, 0)); Lathe(k, Vector3.zero, new[] { P(0.02f, -0.20f), P(r * 0.6f, -0.13f), P(r * 0.93f, -0.06f) }, 24); }
        /// <summary>月の鈴</summary>
        static void Suzu(MeshKit k, Vector3 c, float r)
        {
            var gold = new Color(0.62f, 0.50f, 0.34f, 0); K(k, 0, 0, 0.2f, gold); var up = new Vector2[8]; for (int i = 0; i < 8; i++) { float a = Mathf.Lerp(0.02f, 1.40f, i / 7f); up[i] = P(Mathf.Sin(a) * r, -Mathf.Cos(a) * r); } Lathe(k, c, up, 20); var dn = new Vector2[8]; for (int i = 0; i < 8; i++) { float a = Mathf.Lerp(1.74f, 3.10f, i / 7f); dn[i] = P(Mathf.Sin(a) * r, -Mathf.Cos(a) * r); } Lathe(k, c, dn, 20); K(k, 0, 1.3f, 0.12f, PALE); Lathe(k, c, new[] { P(r * 1.0f, -0.08f), P(r * 1.12f, -0.05f), P(r * 1.12f, 0.05f), P(r * 1.0f, 0.08f) }, 20);
            K(k, 0, 0, 0.3f, PALE); Box(k, c + new Vector3(0, r + 0.05f, 0), new Vector3(0.09f, 0.08f, 0.09f), 0.02f); K(k, 0, 0, 0.5f, new Color(0.05f, 0.05f, 0.14f, 0)); Box(k, c + new Vector3(0, -r * 0.93f, 0), new Vector3(r * 0.72f, 0.05f, 0.035f), 0, true); for (int e = 0; e < 3; e++) { k.at = Matrix4x4.TRS(c, Quaternion.Euler(0, e * 120, 0), Vector3.one); Crest(k, new Vector3(0, 0.30f * r + 0.05f, r * 0.96f), 0.11f, 0.03f, 1.4f, 0.1f, 0, 8); } k.at = Matrix4x4.identity;
        }
        /// <summary>場をとじる、月の帳。切れ目の所は濃く</summary>
        Mesh Tobari(Room.Hall h)
        {
            var k = new MeshKit(); int n = 168; float R = h.R - 0.22f; int o = k.Count; bool top = h.c.y > 99; for (int i = 0; i <= n; i++) { float a = i * Mathf.PI * 2 / n; var d = new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)); float g = 0; foreach (var q in h.gaps) { var v = q - h.c; float e = Mathf.Abs(Mathf.DeltaAngle(a * Mathf.Rad2Deg, Mathf.Atan2(v.x, v.z) * Mathf.Rad2Deg)) * Mathf.Deg2Rad * R; g = Mathf.Max(g, 1 - Mathx.Step(2.2f, 2.9f, e)); } var w = Hero.U(h.c) + d * R; bool inn = h.c.y > 1 && !top && new Vector2(w.x, w.z).magnitude < Core(h.c.y + 1); float al = inn ? 0 : Mathf.Max(g, 0.20f); for (int j = 0; j < 2; j++) { K(k, 0, 0, 0, new Color(1, 1, 1, al)); k.Point(d * R + Vector3.up * (j * 5), new Vector2(a * R, j * 5)); } } for (int i = 0; i < n; i++) { int p = o + i * 2; k.Quad(p, p + 1, p + 3, p + 2); } return k.Build("tobari");
        }

        /// <summary>層ごとの色あい：渚＝群青、潮＝海の碧、玉＝月の銀、鏡＝すみれ、潮守り＝宵の紅むらさき、頂＝澄んだ青</summary>
        static readonly Color[] HUE = { new Color(1, 1, 1), new Color(0.72f, 1.36f, 0.90f), new Color(1.55f, 1.28f, 0.84f), new Color(1.75f, 0.84f, 1.08f), new Color(2.35f, 0.66f, 0.88f), new Color(1.0f, 1.12f, 1.05f) }; Color hue = Color.white;
        /// <summary>床からの高さ（跳んでいる間だけ）。柱や灯籠を、どこまですかすかに使う</summary>
        static float Ukabu(World w, Rui r) { return r.ground ? 0 : Mathf.Clamp(r.p.y - w.room.Floor(r.p), 0, 40); }
        void Hue(float dt, World w)
        {
            // 登る高さで、となりの色へうつっていく
            float y = w.hero.p.y; int i = 0; while (i < 4 && y > room.halls[i + 1].c.y - 0.5f) i++; float a = room.halls[i].c.y, b = room.halls[i + 1].c.y, t = Mathx.Step(0.25f, 0.95f, (y - a) / (b - a)); var q = w.free ? HUE[0] : Color.Lerp(HUE[i], HUE[i + 1], y > 99 ? 1 : t); q = Color.Lerp(q, HUE[0], Mathf.Max(blue * 0.45f, dawn)); hue = Color.Lerp(hue, q, 1 - Mathf.Exp(-1.6f * dt)); hue.a = 1; Shader.SetGlobalVector(TN, hue); var hp = Hero.U(w.hero.p); Shader.SetGlobalVector(HE, new Vector4(hp.x, hp.y + 1.05f, hp.z, 1 + Ukabu(w, w.hero))); Shader.SetGlobalFloat(YU, room.Floor(new V3(w.cam.pos.x, w.cam.pos.y + 0.1f, w.cam.pos.z))); bool du = w.twin.On && w.twin.see > 0.5f; var kp = du ? Hero.U(w.twin.me.p) : hp; Shader.SetGlobalVector(KP, new Vector4(kp.x, kp.y + 1.05f, kp.z, du ? 1 + Ukabu(w, w.twin.me) : 0));
        }

        void Alive(float dt, World w, Vector3 eye)
        {
            for (int i = 0; i < 6; i++) { bool on = Mathf.Abs(i - w.area) < 2; foreach (var g in fine[i]) if (g.activeSelf != on) g.SetActive(on); }
            for (int i = 0; i < steps.Count; i++)
            {
                var o = steps[i]; var s = room.slabs[o.i]; float see = Mathf.Clamp01(s.see), q = 1 - (1 - see) * (1 - see); var p = Hero.U(s.p); if (s.kind == 2) { Fade(o, s.shake > 0 && !s.off ? 0 : 1 - see); if (s.shake > 0) p += new Vector3(Mathf.Sin(time * 61 + i), Mathf.Sin(time * 47) * 0.4f, Mathf.Cos(time * 53 + i)) * 0.035f; o.t.localRotation = s.off ? Quaternion.Euler(s.t * 26, 0, s.t * 17) : Quaternion.identity; }
                else { Kakeru(o, see > 0.01f ? 0 : 1, s.kind == 1 ? 1 - Mathf.Clamp01(w.blueT / w.BLUE) : s.kind == 4 || s.kind > 7 ? 1 - s.left : 0); float z = q; if (s.kind == 1 && w.blueT < 3 && w.blueT > 0) z *= 0.94f + 0.06f * Mathf.Sin(time * 22); if ((s.kind == 4 || s.kind > 7) && s.shake > 0) z *= 0.90f + 0.10f * Mathf.Sin(time * 30); o.t.localScale = new Vector3(z, s.kind == 3 ? z : 1, z); if (s.kind == 3) { float deg = Room.Deg(s.p); o.t.localRotation = Quaternion.Euler(0, deg, 0); p.y += 0; } else p.y -= (1 - q) * 0.7f; } o.t.localPosition = p;
            }
            foreach (var c in cracks) { var s = room.slabs[c.i]; bool on = s.shake > 0 && !s.off; if (c.t.gameObject.activeSelf != on) c.t.gameObject.SetActive(on); }
            foreach (var o in bells) { var b = room.bells[o.i]; float a = (b.t > 0 ? Mathf.Sin((1 - b.t) * 21) * b.t * b.t * 34 : Mathf.Sin(time * 1.1f + o.i) * 1.6f) * (2.6f / b.len); o.t.localRotation = Quaternion.Euler(0, Room.Deg(b.p), 0) * Quaternion.Euler(a, 0, a * 0.5f); }
            for (int i = 0; i < swings.Count; i++) { var q = room.swings[i]; var o = V3.Dir(q.dir); swings[i].t.localRotation = Quaternion.LookRotation(Vector3.Cross(Hero.U(o), Vector3.up), Vector3.up) * Quaternion.Euler(0, 0, q.now * Mathf.Rad2Deg); }
            foreach (var o in jets) { var j = room.jets[o.i]; bool on = j.st == 2 || j.st == 3 && j.t < 0.5f; Fade(o, on ? j.st == 2 ? 0 : j.t / 0.5f : 1); if (on) { float u = j.st == 2 ? Mathf.Clamp01(j.t / 0.16f) : 1; o.t.localScale = new Vector3(0.9f + 0.1f * Mathf.Sin(time * 31), Mathf.Max(0.05f, u * (2 - u)) * (j.st == 3 ? 1 - 0.7f * j.t / 0.5f : 1), 0.9f + 0.1f * Mathf.Cos(time * 27)); o.t.localRotation = Quaternion.Euler(0, time * 90, 0); } }
            foreach (var o in veils) { float v = w.free ? 0 : room.halls[o.i].veil; Fade(o, 1 - v); }
            for (int i = 0; i < mirrors.Count; i++) { var m = room.mirrors[i]; mirrors[i].t.localRotation = Quaternion.Euler(0, (m.Yaw + m.lag) * Mathf.Rad2Deg, 0); mirrors[i].lit = Mathf.MoveTowards(mirrors[i].lit, m.lit ? 1 : 0, dt * 4); Kakeru(mirrors[i], 0, mirrors[i].lit); }
            for (int i = 0; i < orbs.Count; i++) { var o = room.orbs[i]; var t = orbs[i].t; var was = t.localPosition; float g = room.halls[2].c.y; var now = new Vector3(o.p.x, g + 0.56f + (o.home >= 0 ? 0.55f + 0.10f * Mathf.Sin(time * 1.6f + i) : 0), o.p.z); if (Mathf.Abs(was.y - now.y) < 4) now.y = Mathf.Lerp(was.y, now.y, 1 - Mathf.Exp(-5 * dt)); t.localPosition = now; var mv = now - was; mv.y = 0; if (mv.sqrMagnitude < 4) t.localRotation = (mv.sqrMagnitude > 1e-10f ? Quaternion.AngleAxis(mv.magnitude / 0.55f * Mathf.Rad2Deg, Vector3.Cross(Vector3.up, mv.normalized)) : Quaternion.identity) * (o.home >= 0 ? Quaternion.Euler(0, dt * 40, 0) : Quaternion.identity) * t.localRotation; }
            { bool on = w.seal > 0; if (seal.gameObject.activeSelf != on) seal.gameObject.SetActive(on); float s = 0.55f + 0.15f * w.seal, q = Mathf.Clamp01(1 - (w.time - w.sealT) * 4) * (w.sealT > 0 ? 1 : 0); seal.localScale = new Vector3(s, s, s) * (1 + 0.12f * q); seal.localRotation = Quaternion.Euler(0, (3 - w.seal) * 37 + q * 14, 0); }
            // 青い月：技の間は、頭の上に大きく。あとは、光がつづく間、肩の上に小さく連れそう
            var h = w.hero; castT = h.clip == "aotsuki" && h.st == Rui.St.Atk ? h.t : castT + dt * 2; if (h.clip != "aotsuki" && clipWas == "aotsuki") castT = Mathf.Max(castT, 1.2f); clipWas = h.clip; blue = Mathf.Lerp(blue, w.blueT > 0 ? Mathf.Clamp01(0.35f + w.blueT / w.BLUE) * (w.blueT < 3 ? 0.75f + 0.25f * Mathf.Sin(time * 12) : 1) : 0, 1 - Mathf.Exp(-5 * dt));
            float big = castT < 1.7f ? Mathf.SmoothStep(0, 1, (castT - 0.16f) / 0.42f) * (1 - Mathf.SmoothStep(0, 1, (castT - 1.05f) / 0.45f)) : 0, small = w.blueT > 0 && castT > 1.1f ? 0.05f + 0.13f * w.blueT / w.BLUE : 0, r = Mathf.Max(big * 1.45f, small); bool vis = r > 0.01f; if (tsukiT.gameObject.activeSelf != vis) tsukiT.gameObject.SetActive(vis); if (vis) { var hp = Hero.U(h.p); var fw = hp - eye; fw.y = 0; fw = fw.sqrMagnitude > 0.01f ? fw.normalized : Vector3.forward; var rt = new Vector3(fw.z, 0, -fw.x); var at = Vector3.Lerp(hp + rt * 0.55f + Vector3.up * (1.95f + 0.05f * Mathf.Sin(time * 2)) + fw * 0.2f, hp + Vector3.up * 2.75f + fw * 1.3f, big); tsukiT.position = at; tsukiT.rotation = Quaternion.LookRotation(at - eye); tsukiT.localScale = Vector3.one * r; }
        }
    }
}
