using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 沈んだ「帝国機亀」。本編の指宿のボスと同じ姿（翡翠色の六角の板・真鍮のふち・紅に金の紋・4 つのひれと砲台）を、立体にした物。
    /// 甲羅の中は空で、骨組みと、潮を吸いつづける芯がある。左前の穴が入口、右上のひびが、もう一つの入口、うしろが出口
    /// </summary>
    public sealed class Wreck
    {
        // 本編の絵（104×92 の点）を、1 点 = 0.2525 m で立体にする
        public const float A = 13, B = 11.5f, H = 7.5f, PX = 0.2525f, HEX = 8.6f; const float N = 2.25f;
        static readonly Color[] JADE = { X(0xc8f6e0), X(0x8fdcbc), X(0x58b094), X(0x3a8674), X(0x285e5e), X(0x1a3e48), X(0x0e2430) }, BRASS = { X(0xfff2b8), X(0xf0cc68), X(0xc49432), X(0x8a601c), X(0x523410) }; static readonly Color BONE = X(0x4a4058), HOT = X(0xff4a26);
        static Color X(int h) { return new Color((h >> 16 & 255) / 255f, (h >> 8 & 255) / 255f, (h & 255) / 255f, 0); }
        /// <summary>入口（左前）・もう一つの入口（右上）・出口（うしろ）の、甲羅の上の場所（上から見た x, z）</summary>
        public static readonly Vector2 FRONT = new Vector2(-4.4f, -7.4f), TOP = new Vector2(6.4f, 0.6f), REAR = new Vector2(0.4f, 10.4f);

        public readonly Transform root, lid, shutter, fallen, rear, fan; readonly Material shell, inside, metal, hot, eye, seam, dusk; public float red = 1; /** うしろの板のひびから、外の光がもれる強さ */ public float strain; /** 前の入口から、外の光がさしこんでいる割合（中から見たとき） */ public float day; /** うしろの板は 6 つに割れる */ public readonly Transform[] shard = new Transform[6]; readonly Fx.Light[] lamps = new Fx.Light[4];

        public Wreck(Transform parent, Vector3 at, float yaw)
        {
            Shader.SetGlobalVector("_SeaHull", new Vector4(at.x, at.y, at.z, 1)); Shader.SetGlobalVector("_SeaHullR", new Vector4(1 / A, 1 / H, 1 / B, 0));    // この中には、外の日ざしがとどかない（甲羅はほぼ丸いので、向きは見ない）
            root = Prop.Make("Wreck", null, null, parent, at, Quaternion.Euler(0, yaw, 0)); var pic = Picture(); shell = Prop.Mat(new Color(0.86f, 0.90f, 0.94f), 1, pic, true, 0.35f, 0.7f); inside = Prop.Mat(new Color(0.40f, 0.38f, 0.50f), 1, pic, true, 0, 0.3f); metal = Prop.Clear(Prop.Mat(new Color(0.86f, 0.88f, 0.92f), 0, null, false, 0.3f, 0.7f)); hot = Prop.Clear(Prop.Mat(Color.white, 1, null, false, 0, 0)); eye = Prop.Mat(Color.white, 1, null, false, 0, 0);
            Prop.Make("Shell", Dome(1, false), shell, root, Vector3.zero, Quaternion.identity); Prop.Make("Inside", Dome(0.955f, true), inside, root, Vector3.zero, Quaternion.identity); Prop.Make("Frame", Frame(), metal, root, Vector3.zero, Quaternion.identity); Prop.Make("Body", Body(), metal, root, Vector3.zero, Quaternion.identity); Prop.Make("Eyes", Eyes(), eye, root, Vector3.zero, Quaternion.identity);
            dusk = Prop.Mat(new Color(0.30f, 0.32f, 0.42f), 0, null, false, 0, 0.15f);    // 中から見あげる、落ちてくる板の裏
            lid = Prop.Make("Cracked plate", Plate(2.05f, 0.16f, true), hot, root, On(TOP) + Up(TOP) * 0.05f, Quaternion.FromToRotation(Vector3.up, Up(TOP))); shutter = Prop.Make("Shutter", Plate(2.15f, 0.12f, false), metal, root, On(FRONT) + Up(FRONT) * -0.15f, Quaternion.FromToRotation(Vector3.up, Up(FRONT)));
            fallen = Prop.Make("Fallen plates", Heap(), metal, root, On(FRONT), Quaternion.FromToRotation(Vector3.up, Up(FRONT))); fallen.gameObject.SetActive(false); rear = Prop.Make("Rear plate", null, null, root, On(REAR) + Up(REAR) * 0.02f, Quaternion.FromToRotation(Vector3.up, Up(REAR))); seam = Prop.Mat(Color.white, 1, null, false, 0.25f, 0.6f); for (int i = 0; i < 6; i++) shard[i] = Prop.Make("Rear piece " + i, Shard(i), seam, rear, Mid(i), Quaternion.identity); fan = Prop.Make("Core", Core(), hot, root, new Vector3(1.0f, 2.7f, 5.2f), Quaternion.Euler(0, 180, 0));
        }
        /// <summary>甲羅の面の上の場所（この亀の中での座標）と、そこの外向き</summary>
        public static Vector3 On(Vector2 p) { float r = Rho(p.x, p.y); return new Vector3(p.x, H * Mathf.Pow(Mathf.Max(0, 1 - Mathf.Pow(r, N)), 1 / N), p.y); }
        public static Vector3 Up(Vector2 p) { const float e = 0.15f; var a = On(p + new Vector2(e, 0)) - On(p - new Vector2(e, 0)); var b = On(p + new Vector2(0, e)) - On(p - new Vector2(0, e)); return Vector3.Cross(b, a).normalized; }
        static float Rho(float x, float z) { return Mathf.Pow(Mathf.Pow(Mathf.Abs(x) / A, N) + Mathf.Pow(Mathf.Abs(z) / B, N), 1 / N); }
        public Vector3 World(Vector3 p) { return root.TransformPoint(p); }

        /// <summary>赤い光をゆっくり明滅させ、芯の羽根を回す（t = 時刻, spin = 回る速さ）</summary>
        public void Tick(float t, float dt, float spin)
        {
            float b = red * (0.62f + 0.38f * Mathf.Sin(t * 2.1f)); shell.SetFloat(Prop.GLOW, 0.12f + 0.88f * b); inside.SetFloat(Prop.GLOW, 0.10f + 0.90f * b); hot.SetFloat(Prop.GLOW, 0.15f + 0.85f * b); seam.SetFloat(Prop.GLOW, Mathf.Lerp(0.15f + 0.85f * b, 2.3f + 0.4f * Mathf.Sin(t * 37), strain)); seam.SetColor(Prop.TINT, Color.Lerp(Color.white, new Color(1.05f, 1.08f, 1.25f), strain)); eye.SetFloat(Prop.GLOW, 0.05f + 0.9f * red * (Mathf.Sin(t * 13) * Mathf.Sin(t * 5.3f) > -0.3f ? 1 : 0.25f)); if (fan != null) fan.Rotate(0, 0, spin * dt, Space.Self);
            if (Fx.I == null) return; if (lamps[0] == null) { lamps[0] = Fx.I.Lamp(World(new Vector3(1, 2.9f, 4.4f)), 3.4f, new Color(1.5f, 0.32f, 0.16f)); lamps[1] = Fx.I.Lamp(World(On(FRONT) + Vector3.up * 0.3f), 2.4f, new Color(1.2f, 0.26f, 0.14f)); lamps[2] = Fx.I.Lamp(World(new Vector3(0, 3.0f, -B - 3.2f)), 1.8f, new Color(1.2f, 0.24f, 0.14f)); lamps[3] = Fx.I.Lamp(World(On(TOP) + Vector3.up * 0.4f), 1.8f, new Color(1.1f, 0.34f, 0.14f)); foreach (var l in lamps) l.reach = 13; } foreach (var l in lamps) l.k = b; if (Fx.I.eye != null) lamps[1].k = (1 - day) * b * Mathf.Clamp01(((Fx.I.eye.position - lamps[1].p).magnitude - 2.5f) / 6);    // 穴をくぐるときは、目の前が赤くそまらないように弱める
        }

        // ---------- 入口がふさがる ----------
        /// <summary>芯が止まると、まわりの板が下から順に落ちてきて、入口につみかさなる（板の数・のる時刻・まだ入ってくる光 1 → 0。t = 止まってからの秒）</summary>
        public const int PLATES = 8; const float DROP = 0.55f; public readonly Transform[] falling = new Transform[PLATES];
        public static float Land(int i) { return 0.78f + 0.15f * i; }
        public static float Gap(float t) { float g = 1; for (int i = 0; i < PLATES; i++) g -= (i == 0 ? 0.37f : 0.09f) * Mathx.Step(Land(i) - 0.14f, Land(i), t); return Mathf.Max(0, g); }
        public void Fall(float t)
        {
            bool done = t > Land(PLATES - 1) + 1.6f; fallen.gameObject.SetActive(done);    // 中からのカメラが終わってから、外から見る形に入れかえる
            for (int i = 0; i < PLATES; i++)
            {
                var f = falling[i]; if (f == null) f = falling[i] = Prop.Make("Falling plate " + i, Heap(i), dusk, root, Vector3.zero, Quaternion.identity); float u = Mathf.Clamp01((t - Land(i)) / DROP + 1), s = Mathf.Max(0, t - Land(i)), high = 5.5f * (1 - u * u) + 0.10f * Mathf.Exp(-7 * s) * Mathf.Abs(Mathf.Sin(15 * s)); f.gameObject.SetActive(!done && u > 0);
                f.localPosition = fallen.localPosition + fallen.localRotation * (Seat(i) + Vector3.up * high); f.localRotation = fallen.localRotation * Quaternion.Slerp(Quaternion.Euler(70 * Mathx.Hash(i, 7, 6) - 35, 0, 90 * Mathx.Hash(i, 8, 6) - 45), Quaternion.identity, u * u);
            }
        }
        static Vector3 Seat(int i) { float a = i * 0.9f + 0.4f, R = i == 0 ? 0 : 1.15f + 0.55f * Mathx.Hash(i, 1, 6); return new Vector3(Mathf.Cos(a) * R, 0.10f + 0.13f * i, Mathf.Sin(a) * R); }

        // ---------- 形 ----------
        static Mesh Dome(float k, bool inner) { var m = new MeshKit(); int o = m.Solid(72, 20, Vector3.zero, (u, v) => { float a = u * Mathf.PI * 2, c = Mathf.Cos(a), s = Mathf.Sin(a), q = v * Mathf.PI / 2, r = Mathf.Pow(Mathf.Max(0, Mathf.Cos(q)), 0.9f); c = Mathf.Sign(c) * Mathf.Pow(Mathf.Abs(c), 2 / N); s = Mathf.Sign(s) * Mathf.Pow(Mathf.Abs(s), 2 / N); float x = c * A * r * k, z = s * B * r * k; return new Vector3(x, H * k * Mathf.Pow(Mathf.Max(0, 1 - Mathf.Pow(r, N)), 1 / N), z); }, (u, v) => Color.white); for (int i = o; i < m.Count; i++) m.Uv(i, new Vector2(m[i].x / k / (A * 2) + 0.5f, m[i].z / k / (B * 2) + 0.5f)); if (inner) m.Turn(); return m.Build(inner ? "Wreck inside" : "Wreck shell"); }
        static Mesh Plate(float r, float t, bool cracked)
        {
            var m = new MeshKit(); const int S = 6; Vector3 P(int i, float q, float y) { float a = i * Mathf.PI / 3; return new Vector3(Mathf.Cos(a) * q, y, Mathf.Sin(a) * q); }
            m.color = cracked ? JADE[2] : BRASS[3]; int o = m.Count; for (int i = 0; i <= S; i++) { m.Point(P(i, r * 0.9f, t), Vector2.zero); m.Point(P(i, r, 0), Vector2.zero); m.Point(P(i, r * 0.9f, -t), Vector2.zero); } int top = m.Point(new Vector3(0, t, 0), Vector2.zero), low = m.Point(new Vector3(0, -t, 0), Vector2.zero); for (int i = 0; i < S; i++) { int a = o + i * 3, b = a + 3; m.Quad(a, b, b + 1, a + 1); m.Quad(a + 1, b + 1, b + 2, a + 2); m.Tri(top, b, a); m.Tri(low, a + 2, b + 2); }
            if (cracked) { m.color = new Color(1, 0.42f, 0.14f, 1); for (int i = 0; i < 5; i++) { float a = i * 1.26f + 0.3f; var p0 = new Vector3(0.1f, t + 0.02f, 0.05f); var p1 = p0 + new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)) * r * 0.42f; var p2 = p1 + new Vector3(Mathf.Cos(a + 0.7f), 0, Mathf.Sin(a + 0.7f)) * r * 0.40f; m.Tube(new[] { p0, p1, p2 }, v => 0.055f * (1.1f - v), 6); } } else for (int i = -3; i <= 3; i++) { m.color = BRASS[i % 2 == 0 ? 2 : 4]; m.Slab(new Vector3(i * r * 0.26f, t + 0.05f, 0), new Vector3(0.09f, 0.07f, r * 0.80f * Mathf.Sqrt(1 - i * i * 0.075f))); }
            return m.Build("Plate", true);
        }
        const float RR = 2.3f; static readonly Vector3 HUB = new Vector3(0.16f, 0, 0.09f); static Vector3 Rim(int k, float q, float y) { float a = k * Mathf.PI / 3; return new Vector3(Mathf.Cos(a) * q, y, Mathf.Sin(a) * q); }
        /// <summary>うしろの板の、割れた 1 切れの重心</summary>
        public static Vector3 Mid(int i) { return (HUB + Rim(i, RR, 0) + Rim(i + 1, RR, 0)) / 3; }
        /// <summary>うしろの板の 1 切れ。となりとのつぎ目と、まん中の枝分かれが、ひび（表にも裏にもある）</summary>
        static Mesh Shard(int i)
        {
            var m = new MeshKit(); const float t = 0.16f; var o = Mid(i); m.at = Matrix4x4.Translate(-o); void F(Color k, params Vector3[] q) { m.color = k; var c = Vector3.zero; foreach (var e in q) c += e / q.Length; bool turn = Vector3.Dot(Vector3.Cross(q[1] - q[0], q[2] - q[0]), c - o) < 0; int b = m.Count; for (int j = 0; j < q.Length; j++) m.Point(q[turn ? q.Length - 1 - j : j], Vector2.zero); if (q.Length == 3) m.Tri(b, b + 1, b + 2); else m.Quad(b, b + 1, b + 2, b + 3); }
            Vector3 a0 = Rim(i, RR, 0), b0 = Rim(i + 1, RR, 0); for (int s = -1; s <= 1; s += 2)
            {
                var y = Vector3.up * (t * s); Vector3 a = Rim(i, RR * 0.9f, 0) + y, b = Rim(i + 1, RR * 0.9f, 0) + y, h = HUB + y, up = Vector3.up * (0.014f * s); F(s > 0 ? JADE[2] : BONE, h, a, b); F(JADE[6], a0, b0, b, a); F(JADE[6], HUB, h, a, a0); F(JADE[6], HUB, h, b, b0);
                var gl = new Color(1.0f, 0.60f, 0.26f, 1); var side = (b - a).normalized; void Crack(Vector3 p, Vector3 q, float w0, float w1) { var x = Vector3.Cross(Vector3.up, q - p).normalized; if (Vector3.Dot(x, o - p) < 0) x = -x; F(gl, p + up, q + up, q + x * w1 + up, p + x * w0 + up); }
                Crack(h, Vector3.Lerp(h, a, 0.94f), 0.075f, 0.022f); Crack(h, Vector3.Lerp(h, b, 0.94f), 0.075f, 0.022f); var mid = Vector3.Lerp(h, (a + b) / 2, 0.52f) + side * (0.22f * (i % 2 == 0 ? 1 : -1)); Crack(Vector3.Lerp(h, i % 2 == 0 ? b : a, 0.36f), mid, 0.055f, 0.045f); Crack(mid, Vector3.Lerp(mid, i % 2 == 0 ? a : b, 0.62f), 0.045f, 0.012f);
            }
            return m.Build("Rear piece", true);
        }
        /// <summary>はがれた六角の板。暗いふち・明るい段・内がわの面（甲羅の絵と同じ塗り）。chip = 欠けたかど</summary>
        public static void Hexa(MeshKit m, Vector3 p, Quaternion q, float r, float t, int tone, int chip = -1)
        {
            Vector3 P(int i, float k, float y) { i %= 6; float a = i * Mathf.PI / 3, w = i == chip ? 0.55f : 1; return p + q * new Vector3(Mathf.Cos(a) * r * k * w, y, Mathf.Sin(a) * r * k * w); }
            void F(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Color k) { m.color = k; if (Vector3.Dot(Vector3.Cross(b - a, c - a), (a + b + c + d) / 4 - p) < 0) { var e = b; b = d; d = e; } int o = m.Point(a, Vector2.zero); m.Point(b, Vector2.zero); m.Point(c, Vector2.zero); m.Point(d, Vector2.zero); m.Quad(o, o + 1, o + 2, o + 3); }
            for (int i = 0; i < 6; i++) { int j = i + 1; var s = JADE[Mathf.Clamp(tone + (i < 3 ? 1 : -1), 0, 5)]; F(P(i, 1, -t * 0.5f), P(j, 1, -t * 0.5f), P(j, 1, t * 0.5f), P(i, 1, t * 0.5f), JADE[6]); F(P(i, 1, t * 0.5f), P(j, 1, t * 0.5f), P(j, 0.90f, t), P(i, 0.90f, t), JADE[6]); F(P(i, 0.90f, t), P(j, 0.90f, t), P(j, 0.72f, t * 1.3f), P(i, 0.72f, t * 1.3f), s); F(P(i, 0.72f, t * 1.3f), P(j, 0.72f, t * 1.3f), P(j, 0, t * 1.3f), P(i, 0, t * 1.3f), JADE[tone]); F(P(i, 1, -t * 0.5f), P(j, 1, -t * 0.5f), P(j, 0, -t * 0.7f), P(i, 0, -t * 0.7f), BONE); }
        }
        /// <summary>入口につみかさなった板と骨組み。only = 1 枚だけ（その板のまん中が、原点）</summary>
        static Mesh Heap(int only = -1)
        {
            var m = new MeshKit(); for (int i = 0; i < PLATES; i++) if (only < 0 || only == i) { Hexa(m, only < 0 ? Seat(i) : Vector3.zero, Quaternion.Euler(34 * (Mathx.Hash(i, 4, 6) - 0.5f), 60 * Mathx.Hash(i, 5, 6), 34 * (Mathx.Hash(i, 6, 6) - 0.5f)), 1.25f + 0.35f * Mathx.Hash(i, 2, 6), 0.11f, 2 + i % 2, i % 3 == 1 ? i % 6 : -1); }
            if (only >= 0) return m.Build("Falling plate");
            // 折れた骨組みと、真鍮のふちの切れはし
            m.color = BONE; for (int i = 0; i < 3; i++) { float a = i * 2.1f + 0.7f; var d = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); m.Tube(new[] { d * 2.5f - Vector3.up * 0.3f, d * 1.4f + Vector3.up * 0.9f, -d * 0.2f + Vector3.up * 1.5f, -d * 1.3f + Vector3.up * 1.25f }, v => 0.17f - 0.05f * v, 8); } m.color = BRASS[2]; for (int i = 0; i < 2; i++) { float a = i * 2.6f + 2.2f; var d = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var e = new Vector3(-d.z, 0, d.x); m.Tube(new[] { d * 1.9f - e * 1.1f + Vector3.up * 0.4f, d * 2.05f + Vector3.up * 0.95f, d * 1.6f + e * 1.2f + Vector3.up * 0.8f }, v => 0.21f, 9); } return m.Build("Fallen plates");
        }
        static Mesh Core()
        {
            var m = new MeshKit(); m.color = BONE; m.Tube(new[] { new Vector3(0, 0, -1.0f), new Vector3(0, 0, 0), new Vector3(0, 0, 0.5f) }, v => 1.55f, 22); m.color = BRASS[2]; Loop(m, 1.75f, 0.17f, 0.5f); Loop(m, 1.2f, 0.09f, 0.55f); m.color = new Color(1, 0.30f, 0.14f, 1); m.Ball(new Vector3(0, 0, 0.55f), new Vector3(0.62f, 0.62f, 0.34f), 18, 12); for (int i = 0; i < 7; i++) { var q = Quaternion.Euler(0, 0, i * 360 / 7f); m.color = i % 2 == 0 ? BRASS[1] : BRASS[3]; m.Slab(q * new Vector3(0, 1.08f, 0.62f), new Vector3(0.17f, 0.52f, 0.045f), q * Quaternion.Euler(0, 32, 0)); } return m.Build("Core", true);
        }
        static void Loop(MeshKit m, float R, float r, float z) { m.Solid(30, 8, new Vector3(0, 0, z), (u, v) => { float a = u * Mathf.PI * 2, b = v * Mathf.PI * 2; return new Vector3(Mathf.Cos(a) * (R + r * Mathf.Cos(b)), Mathf.Sin(a) * (R + r * Mathf.Cos(b)), z + r * Mathf.Sin(b)); }); }
        /// <summary>中の骨組み</summary>
        static Mesh Frame()
        {
            var m = new MeshKit { color = BONE }; for (int i = -2; i <= 2; i++) { float z = i * 3.9f, w = A * Mathf.Sqrt(Mathf.Max(0, 1 - z * z / (B * B))) * 0.93f, h = H * Mathf.Sqrt(Mathf.Max(0, 1 - z * z / (B * B))) * 0.93f; var p = new Vector3[9]; for (int j = 0; j < 9; j++) { float a = j * Mathf.PI / 8; p[j] = new Vector3(Mathf.Cos(a) * w, Mathf.Sin(a) * h, z); } m.Tube(p, v => 0.20f, 8); }
            foreach (var x in new[] { -6.2f, 0f, 6.2f }) { var p = new Vector3[7]; for (int j = 0; j < 7; j++) { float z = Mathf.Lerp(-9.5f, 9.5f, j / 6f), k = 1 - x * x / (A * A) - z * z / (B * B); p[j] = new Vector3(x, H * 0.91f * Mathf.Sqrt(Mathf.Max(0.02f, k)), z); } m.Tube(p, v => 0.15f, 7); }
            // 芯へつながる管
            m.color = X(0x6a5a70); for (int i = 0; i < 6; i++) { float a = i * 1.05f + 0.4f, w = Mathf.Sign(Mathf.Cos(a)) * Mathf.Max(Mathf.Abs(Mathf.Cos(a)), 0.62f);    /* 芯の正面は、管でふさがない */ m.Tube(new[] { new Vector3(1.0f + Mathf.Cos(a) * 1.2f, 2.7f + Mathf.Sin(a) * 1.2f, 5.9f), new Vector3(1.0f + Mathf.Cos(a) * 3.2f, 2.9f + Mathf.Sin(a) * 1.9f, 6.9f), new Vector3(w * 6.4f, Mathf.Max(0.2f, 2.0f + Mathf.Sin(a) * 2.4f), 5.0f - 2 * Mathx.Hash(i, 3, 4)), new Vector3(w * 9.0f, 0.1f, 2.0f - 4 * Mathx.Hash(i, 4, 4)) }, v => 0.24f - 0.05f * v, 9); } return m.Build("Wreck frame");
        }
        /// <summary>ふち・頭・ひれ・砲台</summary>
        static Mesh Body()
        {
            var m = new MeshKit(); Vector3 R(float t) { float a = t * Mathf.PI * 2, c = Mathf.Cos(a), s = Mathf.Sin(a); return new Vector3(Mathf.Sign(c) * Mathf.Pow(Mathf.Abs(c), 2 / N) * A, 0.25f, Mathf.Sign(s) * Mathf.Pow(Mathf.Abs(s), 2 / N) * B); }
            m.Solid(90, 8, Vector3.zero, (u, v) => { var p = R(u); var o = new Vector3(p.x, 0, p.z).normalized; float b = v * Mathf.PI * 2; return p + o * (Mathf.Cos(b) * 0.62f) + Vector3.up * (Mathf.Sin(b) * 0.62f); }, (u, v) => { float f = Mathf.Repeat(u * 30, 1); return f < 0.10f ? BRASS[4] : BRASS[v > 0.1f && v < 0.42f ? 1 : 2]; }); m.color = BRASS[0]; for (int i = 0; i < 30; i++) { var p = R((i + 0.55f) / 30); m.Ball(p + new Vector3(p.x, 0, p.z).normalized * 0.42f + Vector3.up * 0.46f, Vector3.one * 0.20f, 8, 6); }
            // 頭：翡翠色の丸い兜、真鍮の帯、暗いあごに金の歯
            var h = new Vector3(0, 0, -B); m.color = JADE[4]; m.Tube(new[] { h + new Vector3(0, 1.0f, 2.0f), h + new Vector3(0, 1.3f, 0), h + new Vector3(0, 1.4f, -1.4f) }, v => 1.75f, 18, 0.8f);
            Vector3 Hd(float u, float v) { float a = u * Mathf.PI * 2, b = v * Mathf.PI, s = Mathf.Sin(b), z = -Mathf.Cos(b), y = Mathf.Sin(a) * s; return h + new Vector3(Mathf.Cos(a) * s * 2.55f * (1 - 0.16f * Mathx.Step(-0.1f, -1, z)), 1.9f + y * (y > 0 ? 1.9f : 1.25f), -2.9f + z * 2.7f); }
            m.Solid(36, 20, h + new Vector3(0, 1.8f, -3.0f), Hd, (u, v) => { float y = Mathf.Sin(u * Mathf.PI * 2) * Mathf.Sin(v * Mathf.PI), z = -Mathf.Cos(v * Mathf.PI); return y < 0.06f && y > -0.16f ? BRASS[2] : y <= -0.16f ? JADE[5] : z < -0.45f ? JADE[1] : JADE[2]; });
            // 頭の板のつぎ目（面の色でなく、細い筋で引く）
            m.color = JADE[6]; { var q = new Vector3[9]; for (int i = 0; i < 9; i++) q[i] = Hd(0.25f, 0.07f + 0.86f * i / 8); m.Tube(q, v => 0.055f, 6); foreach (float w in new[] { 0.36f, 0.56f, 0.76f }) { q = new Vector3[9]; for (int i = 0; i < 9; i++) q[i] = Hd(0.015f + 0.47f * i / 8, w); m.Tube(q, v => 0.055f, 6); } }
            m.color = JADE[3]; m.Solid(24, 8, h + new Vector3(0, 0.35f, -3.4f), (u, v) => { float a = u * Mathf.PI * 2, b = v * Mathf.PI, s = Mathf.Sin(b); return h + new Vector3(Mathf.Cos(a) * s * 2.1f, 0.42f - Mathf.Cos(b) * 0.55f, -3.3f + Mathf.Sin(a) * s * 2.0f); }); for (int i = -5; i <= 5; i++) { float a = -Mathf.PI / 2 + i * 0.22f; m.color = BRASS[1]; m.Slab(h + new Vector3(Mathf.Cos(a) * 2.02f, 1.02f, -3.3f + Mathf.Sin(a) * 1.98f), new Vector3(0.12f, 0.17f, 0.09f), Quaternion.Euler(0, -a * Mathf.Rad2Deg - 90, 0)); }
            m.color = X(0x181420); for (int s = -1; s <= 1; s += 2) m.Ball(h + new Vector3(s * 1.62f, 2.35f, -4.25f), new Vector3(0.56f, 0.52f, 0.56f), 14, 9);
            // ひれ（根もと x, z, 向き, 長さ, 幅）
            Flip(m, new Vector3(10.1f, 0.3f, -6.6f), 36, 7.4f, 2.0f, -8); Flip(m, new Vector3(-10.1f, 0.3f, -6.6f), 144, 7.4f, 2.0f, 14); Flip(m, new Vector3(10.6f, 0.3f, 5.6f), -25, 5.2f, 1.6f, -4); Flip(m, new Vector3(-10.6f, 0.3f, 5.6f), 205, 5.2f, 1.6f, 4);
            // こわれた砲台
            foreach (var g in new[] { new Vector2(-7.6f, 4.0f), new Vector2(7.6f, 4.6f), new Vector2(-8.6f, -3.0f), new Vector2(6.6f, -5.2f) }) { var p = On(g); var q = Quaternion.FromToRotation(Vector3.up, Up(g)); m.at = Matrix4x4.TRS(p, q * Quaternion.Euler(90, 0, 0), Vector3.one); m.color = BRASS[2]; Loop(m, 1.45f, 0.26f, -0.15f); m.color = X(0x241c30); m.Ball(new Vector3(0, 0, -0.05f), new Vector3(1.3f, 1.3f, 0.35f), 16, 8); m.color = BRASS[3]; m.Tube(new[] { new Vector3(0, 0, 0), new Vector3(0.3f, 0.5f, -0.7f), new Vector3(0.5f, 1.3f, -1.1f) }, v => 0.36f - 0.08f * v, 10); m.at = Matrix4x4.identity; } return m.Build("Wreck body", false, true);
        }
        static void Flip(MeshKit m, Vector3 p, float ang, float len, float wid, float droop)
        {
            m.at = Matrix4x4.TRS(p, Quaternion.Euler(0, ang, droop), Vector3.one); m.Solid(20, 22, new Vector3(len / 2, 0, 0), (u, v) => { float t = v, h = wid * (0.34f + 0.66f * Mathf.Sin(Mathf.PI * Mathf.Pow(Mathf.Clamp01(t), 0.62f))) * (t > 0.86f ? Mathf.Sqrt(Mathf.Max(0, (1 - t) / 0.14f)) : 1), a = u * Mathf.PI * 2; return new Vector3(t * len, Mathf.Sin(a) * 0.34f * (1 - 0.6f * t) * Mathf.Min(1, h), Mathf.Cos(a) * h); }, (u, v) => { float e = Mathf.Abs(Mathf.Cos(u * Mathf.PI * 2)); if (e > 0.86f) return BRASS[1]; if (v < 0.09f) return BRASS[2]; return Mathf.Repeat(v * len / (6.5f * PX) + 0.1f, 1) < 0.16f ? JADE[5] : JADE[2]; }); m.at = Matrix4x4.identity;
        }
        static Mesh Eyes() { var m = new MeshKit { color = new Color(1, 0.30f, 0.20f, 1) }; for (int s = -1; s <= 1; s += 2) m.Ball(new Vector3(s * 1.84f, 2.38f, -B - 4.52f), new Vector3(0.36f, 0.32f, 0.36f), 12, 8); return m.Build("Wreck eyes"); }

        // ---------- 甲羅の絵（a: 0 = 穴, 0.6 = 板, 1 = 赤く光るひび） ----------
        static readonly string[] CREST = { ".....ggggg.....", "...ggrrrrrgg...", "..grrrrrrrrrg..", ".grrrrrGrrrrrg.", ".grrrrGGGrrrrg.", "grrrrGGGGGrrrrg", "grrrGGGrGGGrrrg", "grrGGGrrrGGGrrg", "grrrGGGrGGGrrrg", "grrrrGGGGGrrrrg", ".grrrrGGGrrrrg.", ".grrrrrGrrrrrg.", "..grrrrrrrrrg..", "...ggrrrrrgg...", ".....ggggg....." };
        static Texture2D pic; static Texture2D Picture()
        {
            if (pic != null) return pic; const int S = 768; const float W2 = A / PX, H2 = B / PX;
            Color32 Spot(float i, float j)
            {
                float x = ((i + 0.5f) / S * 2 - 1) * W2, y = -((j + 0.5f) / S * 2 - 1) * H2, cd = Mathf.Sqrt(x * x + y * y); Color k; float al = 0.6f;
                // 六角のます目（本編の絵と同じ並び）
                float q = 2f / 3 * x / HEX, r = (-1f / 3 * x + 0.57735f * y) / HEX, s = -q - r; float rq = Mathf.Round(q), rr = Mathf.Round(r), rs = Mathf.Round(s), dq = Mathf.Abs(rq - q), dr = Mathf.Abs(rr - r), ds = Mathf.Abs(rs - s); if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs; float cx = HEX * 1.5f * rq, cy = HEX * 1.73205f * (rr + rq / 2), dx = x - cx, dy = y - cy, e = HEX * 0.866f - Mathf.Max(Mathf.Abs(dy), Mathf.Abs(0.866f * dx + 0.5f * dy), Mathf.Abs(0.866f * dx - 0.5f * dy)); float hv = Mathf.Repeat(Mathf.Sin(rq * 127.1f + rr * 311.7f) * 43758.5453f, 1);
                Vector2 m = new Vector2(cx * PX, -cy * PX), at = new Vector2(x * PX, -y * PX); bool hole = (at - FRONT).magnitude < 2.0f || (at - TOP).magnitude < 1.85f || (at - REAR).magnitude < 2.1f, near = (at - FRONT).magnitude < 2.5f || (at - TOP).magnitude < 2.2f || (at - REAR).magnitude < 2.5f;
                if (hole) return new Color32(20, 16, 30, 0);
                if (cd < 11.4f) { int u = Mathf.Clamp((int)(x / 11.4f * 7.5f + 7.5f), 0, 14), v = Mathf.Clamp((int)(y / 11.4f * 7.5f + 7.5f), 0, 14); char ch = CREST[v][u]; k = cd > 9.6f ? (dx + dy < 0 ? BRASS[1] : BRASS[3]) : ch == 'G' ? X(0xffd860) : X(0xb02434); }
                else if (cd < 12.4f) k = JADE[6];
                else
                {
                    float ex = cx / W2, ey = cy / H2; int t = hv < 0.22f ? 3 : 2; if (hv > 0.80f && cd > 16) t = 4; k = e < 0.9f ? JADE[6] : e < 2.2f ? JADE[Mathf.Clamp(t + (dx * 0.9f + dy < 0 ? -1 : 1), 0, 5)] : JADE[t];
                    if (hv > 0.86f && cd > 16 && e > 1.1f) { float g = Mathx.Hash((int)(x * 1.6f), (int)(y * 1.6f), 8); k = g > 0.86f ? X(0xff7a20) : g > 0.70f ? X(0xb02414) : X(0x1a1424); al = g > 0.70f ? 1 : 0.6f; }      // こわれた板：骨組みと、赤い火
                    float f = Mathf.Abs(Mathx.Noise(x * 0.085f, y * 0.085f, 3)) + 0.5f * Mathf.Abs(Mathx.Noise(x * 0.21f, y * 0.21f, 7)), w = Mathx.Noise(x * 0.035f, y * 0.035f, 12); if (w > 0.02f && f < 0.075f) { k = f < 0.040f ? HOT : JADE[6]; al = f < 0.040f ? 1 : 0.6f; }      // ひび
                }
                if (near) { k = X(0x241a20); al = 0.6f; } return new Color32((byte)(k.r * 255), (byte)(k.g * 255), (byte)(k.b * 255), (byte)(al * 255));
            }
            // 色の変わり目だけ、9 点の平均にする（近くで見ても、ぎざぎざにならないように）
            var a0 = new Color32[S * S]; for (int j = 0; j < S; j++) for (int i = 0; i < S; i++) a0[j * S + i] = Spot(i, j); var c = (Color32[])a0.Clone(); bool Same(Color32 a, Color32 b) { return a.r == b.r && a.g == b.g && a.b == b.b && a.a == b.a; }
            for (int j = 1; j < S - 1; j++) for (int i = 1; i < S - 1; i++)
            {
                int o = j * S + i; var m = a0[o]; if (Same(m, a0[o + 1]) && Same(m, a0[o - 1]) && Same(m, a0[o + S]) && Same(m, a0[o - S])) continue; int R = 0, G = 0, U = 0, L = 0; for (int v = -1; v <= 1; v++) for (int u = -1; u <= 1; u++) { var q = Spot(i + u / 3f, j + v / 3f); R += q.r; G += q.g; U += q.b; L += q.a; } c[o] = new Color32((byte)(R / 9), (byte)(G / 9), (byte)(U / 9), (byte)(L / 9));
            }
            pic = new Texture2D(S, S, TextureFormat.RGBA32, true, true) { name = "Wreck shell", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave }; pic.SetPixels32(c); pic.Apply(true, true); return pic;
        }
    }
}
