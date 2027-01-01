using UnityEngine;
using UnityEngine.Rendering;

namespace Shio
{
    /// <summary>月詠ルイの体と、手の中の月（三日月の双刃・半月の弓・満月の輪）。決まりの側の動きの名前を受けとって、姿・布・顔・刃を出す</summary>
    public sealed class Doll
    {
        public readonly Hero hero; readonly int who; int n = -1; readonly Texture2D face, over; bool faced; float yawWas, lean, lookX, lookY; Vector3 posWas; public string faceNow = "normal"; readonly int[] hand = new int[2]; readonly Mesh[] moon = new Mesh[2]; readonly Material mat; readonly MaterialPropertyBlock mp = new MaterialPropertyBlock(); public float charge; static readonly int K0 = Shader.PropertyToID("_K0"), K2 = Shader.PropertyToID("_K2"); /// <summary>刃の色（a = 染める割合）</summary>
        public Color tint = Color.clear;
        /// <summary>刃の先と、内がわ（体の側の座標）</summary>
        readonly V3[] tip = new V3[2], mid = new V3[2], low = new V3[2];
        /// <summary>who 0 ルイ、1 もうひとりのルイ（形は同じ物を使い、色と顔は別に持つ）</summary>
        public Doll(HeroModel hm, Shader blade, RigDef def, ClipSet clips, int who = 0)
        {
            this.who = who; hero = new Hero(hm, def, clips); Texture2D T() { var t = new Texture2D(1024, 1024, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave }; t.SetPixels32(new Color32[1024 * 1024]); t.Apply(true, false); return t; } face = T(); over = T();
            mat = new Material(blade) { hideFlags = HideFlags.HideAndDontSave, renderQueue = 2004 }; mat.SetFloat("_Mode", 1); for (int s = 0; s < 2; s++) { hand[s] = def.Find(s == 0 ? "handR" : "handL"); moon[s] = Moon(def.rest[hand[s]], s); foot[s] = def.Find(s == 0 ? "footR" : "footL"); foot[2 + s] = def.Find(s == 0 ? "shinR" : "shinL"); }
            // 弓は左手、輪は右手。にぎりの所を元に、x = 親指の向き、y = 指の向き（前）、z = 手のひら
            for (int s = 0; s < 2; s++) { V3 DF = X(-0.61074253f, -0.79170303f, 0.01413756f, s), BT = X(0.00863527f, 0.01119387f, 0.99990006f, s), IN = X(0.79178216f, -0.61080357f, 0, s); var g = Hero.U(def.rest[hand[s]] + DF * 0.066f + IN * 0.026f); Vector3 x = Hero.U(BT), y = Hero.U(DF); grip[s] = new Matrix4x4(x, y, Vector3.Cross(x, y), new Vector4(g.x, g.y, g.z, 1)); } bow = Yumi(); ring = Rin();
        }
        readonly Matrix4x4[] grip = new Matrix4x4[2]; readonly Mesh bow, ring; float big, pop = 1, sz = 1; /// <summary>いま手に見えている形（0 三日月 1 半月の弓 2 満月の輪）と、輪が手をはなれているか</summary>
        public int arm; public bool gone2;
        public const float RIN = 0.47f; const float BOW = 0.55f;
        /// <summary>弓の線：半月の弧と、外へはねる先。u = -1〜1。にぎりが (0,0)、弦は後ろ（y が負）</summary>
        static Vector2 Yami(float u) { float a = Mathf.Abs(u), e = 78 * Mathf.Deg2Rad; Vector2 q; if (a <= 0.86f) { float t = a / 0.86f * e; q = new Vector2(Mathf.Sin(t) * BOW, (Mathf.Cos(t) - 1) * BOW); } else { float t = (a - 0.86f) / 0.14f; q = new Vector2(Mathf.Sin(e), Mathf.Cos(e) - 1) * BOW + new Vector2(0.208f, -0.978f) * (0.10f * t * (1 - 0.45f * t)) + new Vector2(0.95f, 0.10f) * (0.085f * t * t); } return u < 0 ? new Vector2(-q.x, q.y) : q; }
        /// <summary>刃の帯：線 P にそって、外へ Wo、内へ Wi。c = 内がわの目じるし</summary>
        static void Ha(MeshKit k, Vector2[] P, System.Func<float, float> Wo, System.Func<float, float> Wi, float h, Vector2 c, float a0 = 0, float a1 = 1)
        {
            int N = P.Length - 1; for (int e = 0; e < 4; e++) { int b = k.Count; for (int i = 0; i <= N; i++) { float u = (float)i / N; var d = (P[Mathf.Min(N, i + 1)] - P[Mathf.Max(0, i - 1)]).normalized; var nn = new Vector2(-d.y, d.x); if (Vector2.Dot(nn, P[i] - c) < 0) nn = -nn; for (int j = 0; j < 2; j++) { int r = (e + j) % 4; Vector2 q = r == 0 ? P[i] + nn * Wo(u) : r == 2 ? P[i] - nn * Wi(u) : P[i]; k.color = new Color(0, 0, 0, r == 0 ? a1 : r == 2 ? a0 : (a0 + a1) * 0.5f); k.Point(new Vector3(q.x, q.y, r == 1 ? h : r == 3 ? -h : 0), new Vector2(u, 0)); } } for (int i = 0; i < N; i++) { int a = b + i * 2; k.Quad(a, a + 2, a + 3, a + 1); } }
        }
        static Mesh Yumi()
        {
            var k = new MeshKit(); const int N = 54; var P = new Vector2[N + 1]; for (int i = 0; i <= N; i++) P[i] = Yami(-1 + 2f * i / N); float B(float u) { return Mathf.Pow(Mathf.Max(0, Mathf.Sin(Mathf.PI * u)), 0.62f); } Ha(k, P, u => 0.004f + 0.046f * B(u), u => 0.003f + 0.022f * B(u), 0.011f, new Vector2(0, -BOW));
            // にぎりの帯と、前へひらく小さな月、上と下の羽
            var G = new Vector2[9]; for (int i = 0; i < 9; i++) G[i] = Yami(-0.075f + 0.15f * i / 8); Ha(k, G, u => 0.030f, u => 0.030f, 0.024f, new Vector2(0, -BOW), 0.05f, 0.25f);
            foreach (int s in new[] { -1, 1 }) { var F = new Vector2[15]; for (int i = 0; i < 15; i++) { float t = i / 14f, a = Mathf.Lerp(-30, 150, t) * Mathf.Deg2Rad; F[i] = new Vector2(s * (0.205f + 0.085f * Mathf.Cos(a)), 0.005f + 0.085f * Mathf.Sin(a)); } Ha(k, F, u => 0.024f * Mathf.Pow(Mathf.Max(0, Mathf.Sin(Mathf.PI * Mathf.Clamp01(u))), 0.8f) + 0.001f, u => 0.010f * Mathf.Sin(Mathf.PI * Mathf.Clamp01(u)) + 0.001f, 0.007f, new Vector2(s * 0.205f, 0.005f)); }
            return k.Build("yumi", true);
        }
        /// <summary>満月の輪。まん中が (0,0)。にぎる所（下）が細く、向こう側が太い</summary>
        static Mesh Rin()
        {
            var k = new MeshKit(); const int N = 72; Vector2[] C(float r, float y = 0) { var P = new Vector2[N + 1]; for (int i = 0; i <= N; i++) { float a = i * Mathf.PI * 2 / N; P[i] = new Vector2(-Mathf.Sin(a) * r, -Mathf.Cos(a) * r + y); } return P; } float F(float u) { return 0.5f - 0.5f * Mathf.Cos(u * Mathf.PI * 2); }
            Ha(k, C(RIN), u => 0.020f + 0.052f * F(u), u => 0.016f + 0.018f * F(u), 0.012f, Vector2.zero); Ha(k, C(RIN * 0.80f, -RIN * 0.055f), u => 0.006f, u => 0.006f, 0.006f, Vector2.zero, 0.4f, 0.8f);
            // 外の刃に、月の光がこぼれるような、五つの羽
            for (int j = 0; j < 5; j++) { float m = (72 + j * 54) * Mathf.Deg2Rad; var Q = new Vector2[13]; for (int i = 0; i < 13; i++) { float t = i / 12f, a = m + (t - 0.35f) * 0.62f, r = RIN + 0.030f + 0.052f * F((a / (Mathf.PI * 2)) % 1) + 0.075f * t * t; Q[i] = new Vector2(-Mathf.Sin(a) * r, -Mathf.Cos(a) * r); } Ha(k, Q, u => 0.017f * Mathf.Sin(Mathf.PI * Mathf.Pow(Mathf.Clamp01(u), 0.7f)) + 0.001f, u => 0.017f * Mathf.Sin(Mathf.PI * Mathf.Pow(Mathf.Clamp01(u), 0.7f)) + 0.001f, 0.007f, Vector2.zero, 0.35f, 1); }
            return k.Build("rin", true);
        }
        /// <summary>手の中の月の、板の上の点。s 0 右手 1 左手、x = 親指の向き、y = 前、z = 手のひら</summary>
        public Vector3 On(int s, float x, float y, float z = 0) { if (s == 1 && arm == 1 && hiraku) return bowM.MultiplyPoint3x4(new Vector3(x * sz, y * sz, z * sz)); var q = grip[s].MultiplyPoint3x4(new Vector3(x * sz, y * sz, z * sz)); return Hero.U(hero.rig.At(hand[s], new V3(q.x, q.y, q.z))); }
        Quaternion hira = Quaternion.identity; Matrix4x4 bowM = Matrix4x4.identity; bool hiraku; float gawa = -1; /// <summary>弓の、ほんとうの向き（手のにぎりから前へ）</summary>
        public Vector3 Aim;
        /// <summary>弓の面を、見る人の方へひらく。手のままだと、うしろからのカメラでは細い線にしか見えないため</summary>
        public void Hiraku(Vector3 eye, float dt)
        {
            if (arm != 1) { hiraku = false; gawa = -1; return; }
            var H = hero.NodeMatrix(hand[1]) * Matrix4x4.Translate(-Hero.U(hero.rig.d.rest[hand[1]])) * grip[1]; Vector3 g = H.GetColumn(3), x0 = ((Vector3)H.GetColumn(0)).normalized, y0 = ((Vector3)H.GetColumn(1)).normalized, v = (eye - g).normalized, r = Vector3.Cross(v, Vector3.up).normalized, u = Vector3.Cross(r, v); Aim = y0; var q0 = Quaternion.LookRotation(y0, x0);
            // かまえ：弧は、矢のとぶ側へふくらむ。まうしろ（まえ）から見る時は、体にかくれない左がわへ
            var sc = y0 - v * Vector3.Dot(y0, v); float L = sc.magnitude, side = Vector3.Dot(sc, r); if (side > 0.36f) gawa = 1; else if (side < 0.20f) gawa = -1; var l0 = r * gawa; var l = Vector3.Lerp(l0, sc / Mathf.Max(L, 0.01f), Mathf.SmoothStep(0, 1, (L - 0.25f) / 0.40f)).normalized; float len = Mathf.Max(Mathf.Min(L, 1), 0.86f); var qp = Quaternion.LookRotation(v * (Mathf.Sqrt(1 - len * len) * (Vector3.Dot(y0, v) < 0 ? -1 : 1)) + l * len, u + r * (0.09f * -gawa));
            // さげている時：体の外の下へふくらむ、ななめの月。横から見えている時は、手のまま
            float so = Vector3.Dot(g - Hero.U(hero.rig.pos), r) < 0 ? -1 : 1, open = Mathf.Abs(Vector3.Dot(Vector3.Cross(x0, y0), v)); var qi = Quaternion.Slerp(q0, Quaternion.LookRotation(v * -0.30f + (r * so - u) * 0.675f, u + r * so), 1 - Mathf.SmoothStep(0, 1, (open - 0.30f) / 0.50f));
            var o = Quaternion.Slerp(qi, qp, big) * Quaternion.Inverse(q0); hira = hiraku ? Quaternion.Slerp(hira, o, 1 - Mathf.Exp(-14 * dt)) : o; hiraku = true; var q = hira * q0; Vector3 X = q * Vector3.up, Y = q * Vector3.forward, Z = Vector3.Cross(X, Y); bowM = new Matrix4x4(X, Y, Z, new Vector4(g.x, g.y, g.z, 1));
        }
        /// <summary>弓の弧の上の点（u = -1 下〜1 上）</summary>
        public Vector3 Limb(float u) { var q = Yami(u); return On(1, q.x, q.y); }
        /// <summary>手のひらの、まん中</summary>
        public Vector3 Palm(int s) { var q = grip[s].MultiplyPoint3x4(Vector3.zero); return Hero.U(hero.rig.At(hand[s], new V3(q.x, q.y, q.z))); }
        /// <summary>輪のまん中</summary>
        public Vector3 Disc { get { return On(0, 0, RIN); } }
        /// <summary>その手に、刃があるか</summary>
        public bool Has(int s) { return arm == 0 || arm == 1 && s == 1 || arm == 2 && s == 0 && !gone2; }
        // 手の向き（休めの姿、Unity の向き）。ugoki/mo.py の DF・BT・INW の x を裏返した物
        static V3 X(float x, float y, float z, int s) { return new V3(s == 0 ? -x : x, y, z); }
        Mesh Moon(V3 o, int s)
        {
            V3 DF = X(-0.61074253f, -0.79170303f, 0.01413756f, s), BT = X(0.00863527f, 0.01119387f, 0.99990006f, s), IN = X(0.79178216f, -0.61080357f, 0, s); var C = o + DF * 0.060f + IN * 0.022f; const int N = 34; var k = new MeshKit(); var P = new Vector2[N + 1]; var W = new float[N + 1]; for (int i = 0; i <= N; i++) { float u = (float)i / N, a = (-118 + 236 * u) * Mathf.Deg2Rad; P[i] = new Vector2(0.158f * Mathf.Sin(a) * (a > 0 ? 1.62f : 1), 0.158f * Mathf.Cos(a) - 0.050f); W[i] = 0.040f * Mathf.Pow(Mathf.Max(0, Mathf.Sin(Mathf.PI * Mathf.Pow(u, 0.92f))), 0.8f); }
            Vector3 F(Vector2 q, float h) { return Hero.U(C + BT * q.x + DF * q.y + IN * h); } for (int e = 0; e < 4; e++) { int b = k.Count; for (int i = 0; i <= N; i++) { var d = (P[Mathf.Min(N, i + 1)] - P[Mathf.Max(0, i - 1)]).normalized; var nn = new Vector2(-d.y, d.x); if (nn.y * (i > N / 4 && i < N * 3 / 4 ? 1 : 0) < 0) nn = -nn; if (Vector2.Dot(nn, P[i] - new Vector2(0, -0.05f)) < 0) nn = -nn; for (int c = 0; c < 2; c++) { int r = (e + c) % 4; var q = r == 0 ? F(P[i] + nn * W[i] * 1.25f, 0) : r == 2 ? F(P[i] - nn * W[i] * 0.75f, 0) : F(P[i], r == 1 ? 0.007f : -0.007f); k.color = new Color(0, 0, 0, r == 0 ? 1 : r == 2 ? 0 : 0.5f); k.Point(q, new Vector2((float)i / N, 0)); } } for (int i = 0; i < N; i++) { int a = b + i * 2; if (s == 0) k.Quad(a, a + 1, a + 3, a + 2); else k.Quad(a, a + 2, a + 3, a + 1); } }
            tip[s] = V(F(P[N], 0)); mid[s] = V(F(P[N / 2] + Vector2.up * 0.05f, 0)); low[s] = V(F(P[0], 0)); return k.Build("moon" + s, true);
        }
        static V3 V(Vector3 v) { return new V3(v.x, v.y, v.z); }
        /// <summary>いまの刃の先（0 右 1 左。k = 0 上の先, 1 まん中, 2 下の先）</summary>
        public Vector3 Tip(int s, int k) { if (arm == 1) return s == 1 ? Limb(k == 0 ? 1 : k == 1 ? 0.55f : -1) : Palm(0); if (arm == 2) return s == 0 ? On(0, 0, k == 0 ? RIN * 2.05f : k == 1 ? RIN * 1.45f : 0) : Palm(1); return Hero.U(hero.rig.At(hand[s], k == 0 ? tip[s] : k == 1 ? mid[s] : low[s])); }

        readonly int[] foot = new int[4];
        /// <summary>足の先（0 右 1 左。k = 0 つま先, 1 すね）</summary>
        public Vector3 Foot(int s, int k) { var W = hero.rig.W; var toe = Hero.U(W[foot[s]]); return k == 0 ? toe + (toe - Hero.U(W[foot[2 + s]])).normalized * 0.16f : Vector3.Lerp(toe, Hero.U(W[foot[2 + s]]), 0.55f); }
        public void Tick(Rui h, float dt, float real, V3? look, V3 wind)
        {
            var a = hero.act; var r = hero.rig; if (h.n != n) { n = h.n; if (a.Id != h.clip || !a.cur.loop) a.Play(h.clip, h.fade, h.rate); } a.rate = h.rate; if ((Hero.U(h.p) - posWas).sqrMagnitude > 9) r.Reset(); posWas = Hero.U(h.p); float turn = dt > 0 ? Mt.Wrap(h.yaw - yawWas) / Mathf.Max(dt, 1e-3f) : 0; yawWas = h.yaw; bool run = h.clip == "hashiri" || h.clip == "kakeru"; lean = Mathf.Lerp(lean, run ? Mathf.Clamp(turn * 0.045f, -0.24f, 0.24f) : 0, 1 - Mathf.Exp(-9 * dt)); r.leanZ = -lean; r.leanX = 0;
            // 刃の大きさ：しずかな時は小さく、技で大きく。形がかわった時は、手の中で、ふくらんで現れる
            arm = h.arm; bool use = h.st == Rui.St.Atk || h.st == Rui.St.Pull || h.st == Rui.St.Fall; big = Mathf.Lerp(big, use ? 1 : 0, 1 - Mathf.Exp(-(use ? 26 : 7) * dt)); float w0 = Mathf.Clamp01(h.swap / 0.26f); pop = w0 * (1 + 0.55f * Mathf.Sin(w0 * Mathf.PI)); sz = (arm == 1 ? Mathf.Lerp(0.74f, 1.24f, big) : arm == 2 ? Mathf.Lerp(0.60f, 1.12f, big) : 1) * Mathf.Max(0.01f, pop);
            float lx = 0, ly = 0; if (look.HasValue) { var o = r.W[r.d.head]; var d = look.Value - o; float q = Mt.Wrap(d.Yaw - h.yaw); lx = Mt.Clamp(q, -0.9f, 0.9f); ly = Mt.Clamp(Mathf.Atan2(d.y, d.Flat), -0.35f, 0.4f); if (Mathf.Abs(q) > 1.9f) lx = ly = 0; } lookX = Mathf.Lerp(lookX, lx, 1 - Mathf.Exp(-6 * dt)); lookY = Mathf.Lerp(lookY, ly, 1 - Mathf.Exp(-6 * dt)); r.lookX = lookX; r.lookY = lookY;
            a.Tick(dt); r.pos = h.p; r.yaw = h.yaw; r.wind = wind; r.Solve(dt); hero.Upload(); faceNow = a.Face; bool f0 = Host.Face(who * 2, faceNow, face, real), f1 = Host.Face(who * 2 + 1, faceNow, over, 0); if (!faced && (f0 || f1)) { faced = true; hero.Model.FaceTexture(1, face); hero.Model.FaceTexture(3, over); }
        }
        void Draw(Mesh m, Matrix4x4 at) { var rp = new RenderParams(mat) { matProps = mp, worldBounds = new Bounds(at.GetColumn(3), Vector3.one * 5), shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false }; Graphics.RenderMesh(rp, m, 0, at); }
        /// <summary>手の中の月を描く。輪が手をはなれている間は、とんでいる所に</summary>
        public void Blades(World w, float gone, float glow)
        {
            var r = w.wa[who]; gone2 = r.on; mp.SetVector(K2, tint); if (gone <= 0.99f)
            {
                mp.SetVector(K0, new Vector4(gone, 0, 0, glow)); Matrix4x4 At(int s) { return hero.NodeMatrix(hand[s]) * Matrix4x4.Translate(-Hero.U(hero.rig.d.rest[hand[s]])); } var S = Matrix4x4.Scale(Vector3.one * sz);
                if (arm == 1) Draw(bow, (hiraku ? bowM : At(1) * grip[1]) * S); else if (arm == 2) { if (!r.on) Draw(ring, At(0) * grip[0] * S * Matrix4x4.Translate(new Vector3(0, RIN, 0))); }
                else for (int s = 0; s < 2; s++) { var c = (Vector3)grip[s].GetColumn(3); Draw(moon[s], At(s) * Matrix4x4.Translate(c) * S * Matrix4x4.Translate(-c)); }
            }
            if (r.on) { mp.SetVector(K0, new Vector4(0, 0, 0, glow + 0.35f)); Draw(ring, Matrix4x4.TRS(Hero.U(r.p), Tobi(r), Vector3.one * Rinsz(r))); }
        }
        /// <summary>とんでいる輪の向き（ほぼ水平に、まわる）と、大きさ</summary>
        public static Quaternion Tobi(Wa r) { return Quaternion.Euler(7 * Mathf.Sin(r.spin * 0.21f), 0, 7 * Mathf.Cos(r.spin * 0.21f)) * Quaternion.Euler(0, r.spin * Mathf.Rad2Deg, 0) * Quaternion.Euler(90, 0, 0); }
        public static float Rinsz(Wa r) { return r.st == 0 ? Mathf.Lerp(1.0f, 2.1f, Mathf.Clamp01(r.t / 0.16f)) : r.st == 1 ? 2.1f + 0.35f * Mathf.Clamp01(r.t * 5) : Mathf.Lerp(2.3f, 1.2f, Mathf.Clamp01(r.t / 0.40f)); }
    }
}
