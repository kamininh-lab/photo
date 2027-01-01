using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Rendering;

namespace Ryugu
{
    /// <summary>泡・光・輪・筋・灯。毎コマ 1 枚の面を書きかえて、まとめて描く。出すだけなら Fx.I.Bubbles(…) のように呼ぶ</summary>
    [ExecuteAlways, DefaultExecutionOrder(60)]
    public sealed class Fx : MonoBehaviour
    {
        public static Fx I { get; private set; }
        public enum Kind { Bubble = 0, Spark = 1, Ring = 2, Streak = 3, Glow = 4, Dust = 5, Drop = 6, Foam = 7, Slick = 8 }
        public struct P { public Vector3 p, v, d; public float r, grow, age, life, drag, rise, len, seed; /** 落ちる速さのふえ方（m/秒²。0 = 落ちない）と、消える高さ（水の面） */ public float fall, floor; public Color c; public Kind k; }
        /// <summary>ともしたままの灯</summary>
        public sealed class Light { public Vector3 p; public float r, k = 1, flicker; public Color c; /** まわりの岩や物を照らす広さ（m）。0 = 照らさない */ public float reach; /** 真下の砂の高さ。にじみが砂に切られて、横の線になるのをふせぐ */ public float floor = NONE; internal Vector3 at = Vector3.one * 1e9f; }
        /// <summary>泡でできた、くぐる輪（出したままの物）。q の前（z）が、くぐる向き</summary>
        public sealed class Hoop { public Vector3 p; public Quaternion q = Quaternion.identity; public float r = Rings.R, k = 1, spin = 0.5f; public Color c; }
        /// <summary>穴からさしこむ光の束（a の穴から b の床へ。wide = 束の半分の幅 m, n = 筋の数）。k を変えると、その場で明るさが変わる</summary>
        public sealed class Beam { public Vector3 a, b; public float wide = 1, k; public int n = 9; public Color c; }
        [StructLayout(LayoutKind.Sequential)] struct V { public Vector3 p; public Color32 c; public Vector4 k, d; }

        const float NONE = -1e6f; /** その場所の、砂の高さ（場面を作るときに入れる） */ public System.Func<float, float, float> ground; float Ground(Vector3 p) { return ground != null ? ground(p.x, p.z) : NONE; }
        public Shader shader; const int MAX = 1500; readonly P[] a = new P[MAX]; readonly V[] v = new V[MAX * 4]; int n; Mesh mesh; Material mat; GameObject body; public readonly List<Light> lights = new List<Light>(); public readonly List<Hoop> hoops = new List<Hoop>(); public readonly List<Beam> beams = new List<Beam>(); static uint seed = 7;
        public int Count { get { return n; } } /** 見る人の場所（灯をえらぶときに使う） */ public Transform eye;
        static float R { get { seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5; return (seed & 0xffffff) / 16777216f; } }
        static Vector3 Ball { get { return new Vector3(R * 2 - 1, R * 2 - 1, R * 2 - 1); } }

        void OnEnable()
        {
            I = this; n = 0; if (shader == null) return; mat = new Material(shader) { hideFlags = HideFlags.HideAndDontSave }; mesh = new Mesh { name = "Fx", hideFlags = HideFlags.HideAndDontSave }; mesh.MarkDynamic();
            mesh.SetVertexBufferParams(MAX * 4, new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.Float32, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord1, VertexAttributeFormat.Float32, 4));
            var t = new ushort[MAX * 6]; for (int i = 0; i < MAX; i++) { int b = i * 4, q = i * 6; t[q] = (ushort)b; t[q + 1] = (ushort)(b + 1); t[q + 2] = (ushort)(b + 2); t[q + 3] = (ushort)(b + 1); t[q + 4] = (ushort)(b + 3); t[q + 5] = (ushort)(b + 2); } mesh.SetIndexBufferParams(t.Length, IndexFormat.UInt16); mesh.SetIndexBufferData(t, 0, 0, t.Length); mesh.subMeshCount = 1; mesh.SetSubMesh(0, new SubMeshDescriptor(0, 0), MeshUpdateFlags.DontRecalculateBounds); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 1e5f);
            body = new GameObject("Fx (made at run time)") { hideFlags = HideFlags.HideAndDontSave }; body.AddComponent<MeshFilter>().sharedMesh = mesh; var r = body.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off;
        }
        void OnDisable() { if (I == this) I = null; Kill(body); Kill(mesh); Kill(mat); }
        static void Kill(Object o) { if (o == null) return; if (Application.isPlaying) Destroy(o); else DestroyImmediate(o); }

        // ---------- 出す ----------
        public void Add(in P q) { if (n < MAX - 340) a[n++] = q; }
        /// <summary>泡をひとかたまり</summary>
        public void Bubbles(Vector3 p, int count, float spread = 0.2f, Vector3 v = default, float size = 0.045f) { for (int i = 0; i < count; i++) { float s = R; Add(new P { k = Kind.Bubble, p = p + Ball * spread, v = v * (0.5f + R * 0.7f) + Ball * 0.4f, r = size * (0.35f + 1.3f * s * s), life = 1.1f + 1.7f * R, drag = 2.4f, rise = 0.7f + 0.9f * s, seed = R, c = new Color(0.80f, 0.97f, 1.0f, 0.85f) }); } }
        /// <summary>光の粒が、ぱっと散る</summary>
        public void Sparkle(Vector3 p, Color c, int count = 14, float speed = 1.8f, float size = 0.09f) { for (int i = 0; i < count; i++) Add(new P { k = Kind.Spark, p = p + Ball * 0.1f, v = Ball.normalized * speed * (0.4f + R), r = size * (0.5f + R), life = 0.5f + 0.7f * R, drag = 2.6f, rise = 0.15f, seed = R, c = c }); }
        /// <summary>ひろがる輪</summary>
        public void Ring(Vector3 p, Vector3 dir, Color c, float r = 0.3f, float grow = 2.6f, float life = 0.55f) { Add(new P { k = Kind.Ring, p = p, d = dir, r = r, grow = grow, life = life, c = c }); }
        public void Dust(Vector3 p, Color c, int count = 8, float spread = 0.6f, float size = 0.7f) { float g = Ground(p); for (int i = 0; i < count; i++) Add(new P { k = Kind.Dust, floor = g, p = p + Ball * spread, v = Ball * 0.7f, r = size * (0.6f + 0.8f * R), grow = 0.7f, life = 1.2f + 1.2f * R, drag = 1.6f, rise = 0.05f, seed = R, c = c }); }
        public void Flash(Vector3 p, Color c, float r = 1.6f, float life = 0.35f) { Add(new P { k = Kind.Glow, floor = Ground(p), p = p, r = r, grow = r, life = life, c = c }); }
        /// <summary>水の面から上がる、しぶき（k = 大きさ）。白いあわが、かんむりのように開き、しずくが高くとんで、面へ落ちて消える</summary>
        public void Splash(Vector3 p, float k)
        {
            float q = Mathf.Sqrt(k), y = p.y - 0.05f; void One(Kind kind, float a, float from, float side, float up, float r) { var o = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); Add(new P { k = kind, p = p + o * from * q, v = (o * side + Vector3.up * up) * q, r = r * q, life = 2.5f, drag = 0.22f, fall = 9.5f, floor = y, seed = R, c = kind == Kind.Foam ? Color.white : new Color(0.86f, 0.98f, 1.0f) }); }
            for (int i = 0, m = (int)(30 * k); i < m; i++) One(Kind.Foam, (i + R) * Mathf.PI * 2 / m, 0.20f + 0.10f * R, 0.7f + 0.9f * R, 1.0f + 1.5f * R, 0.034f + 0.030f * R);      // ひくく開く、かんむり
            for (int i = 0, m = (int)(26 * k); i < m; i++) { float u = R; One(Kind.Foam, R * Mathf.PI * 2, 0.10f + 0.16f * R, 0.25f + 1.1f * R, 2.2f + 2.4f * u, 0.014f + 0.022f * (1 - u)); }      // 細く、高く上がる
            for (int i = 0, m = (int)(64 * k); i < m; i++) { float s = R; One(Kind.Drop, R * Mathf.PI * 2, 0.2f * R, 0.3f + 2.1f * R, 1.8f + 3.8f * R, 0.007f + 0.015f * s * s); }
            for (int i = 0, m = (int)(16 * k) + 4; i < m; i++) { float a = (i + R) * Mathf.PI * 2 / m; var o = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); Slick(p + o * 0.22f * q, o * (0.9f + 0.9f * R) * q, (0.13f + 0.10f * R) * q, 1.1f + 0.5f * R); }
        }
        /// <summary>水の面にうかぶ、白いあわのまだら（v = 広がる向きと速さ）</summary>
        public void Slick(Vector3 p, Vector3 v, float r, float life) { Add(new P { k = Kind.Slick, p = p + Vector3.up * 0.03f, v = v, d = Vector3.up, r = r, grow = 0.16f, life = life, drag = 1.7f, len = R, c = new Color(0.96f, 1.0f, 1.0f) }); }
        /// <summary>水のすぐ下を走る物が、面に引く、小さなしぶき（d = 進む向き）</summary>
public void Wash(Vector3 p, Vector3 d, float k)
        {
            var s = Vector3.Cross(Vector3.up, d).normalized; for (int j = -1; j < 2; j += 2) { Slick(p + s * (j * 0.10f), s * (j * (0.95f + 0.25f * R)), (0.07f + 0.05f * R) * k, 1.25f); Add(new P { k = R < 0.5f ? Kind.Foam : Kind.Drop, p = p + s * (j * 0.10f), v = d * 3.2f + s * (j * (0.7f + 1.2f * R)) + Vector3.up * (0.9f + 1.7f * R) * k, r = (0.012f + 0.026f * R) * k, life = 1.5f, drag = 0.3f, fall = 8, floor = p.y - 0.04f, seed = R, c = Color.white }); } Slick(p, d * 0.4f, 0.10f * k, 0.8f);
        }
        /// <summary>流れの筋：見る人のまわりで、流れのある所にだけ出す</summary>
        public void Streaks(Flow flow, Vector3 near, float time, float dt, Color c, float perSecond = 90, float reach = 13)
        {
            float want = perSecond * dt; int k = (int)want + (R < want - (int)want ? 1 : 0); for (int i = 0; i < k; i++) { var p = near + new Vector3((R * 2 - 1) * reach, (R * 2 - 1) * reach * 0.6f, (R * 2 - 1) * reach); var w = flow.At(p, time); float s = w.magnitude; if (s < 0.6f) continue; float q = Mathf.Clamp01(s / 8); Add(new P { k = Kind.Streak, p = p, v = w, d = w / s, len = 0.35f + 1.5f * q, r = 0.012f + 0.016f * R, life = 0.55f + 0.5f * R, seed = R, c = new Color(c.r, c.g, c.b, c.a * (0.25f + 0.55f * q)) }); }
        }
        public Light Lamp(Vector3 p, float r, Color c, float k = 1, float flicker = 0.15f) { var l = new Light { p = p, r = r, c = c, k = k, flicker = flicker }; lights.Add(l); return l; }
        public void Clear() { n = 0; }

        // ---------- 進める・描く ----------
        void LateUpdate() { if (mesh == null) return; Tick(Application.isPlaying ? Mathf.Min(Time.deltaTime, 0.05f) : 0); }
        public void Tick(float dt)
        {
            float top = Sea.I != null ? Sea.I.level : 0; for (int i = 0; i < n; i++) { var q = a[i]; q.age += dt; if (q.age >= q.life || q.k == Kind.Bubble && q.p.y > top - 0.05f) { a[i--] = a[--n]; continue; } float e = Mathf.Exp(-q.drag * dt); q.v *= e; q.p += q.v * dt; if (q.k == Kind.Bubble) { q.p.y += q.rise * dt; q.p.x += Mathf.Sin(q.age * 7 + q.seed * 40) * 0.12f * dt; q.p.z += Mathf.Cos(q.age * 6 + q.seed * 30) * 0.12f * dt; } else q.p.y += q.rise * dt; q.r += q.grow * dt; if (q.fall > 0) { q.v.y -= q.fall * dt; if (q.v.y < 0 && q.p.y < q.floor) { a[i--] = a[--n]; continue; } } a[i] = q; }
            int m = 0; for (int i = 0; i < n; i++) { ref var q = ref a[i]; float u = q.age / q.life, f = q.k == Kind.Bubble ? Mathf.Min(1, (1 - u) * 5) * Mathf.Min(1, u * 14) : q.k == Kind.Streak ? Mathf.Sin(u * Mathf.PI) : q.k == Kind.Dust ? Mathf.Min(1, u * 6) * (1 - u) : q.k == Kind.Drop || q.k == Kind.Foam ? Mathf.Min(1, (1 - u) * 6) : q.k == Kind.Slick ? 1 - u : (1 - u) * (1 - u); if (q.k == Kind.Drop || q.k == Kind.Foam) { float v = q.v.magnitude; Put(ref m, q.p, q.k, q.r, q.v / Mathf.Max(v, 0.01f), 1 + 0.42f * v, q.c, f); } else if (q.k == Kind.Glow || q.k == Kind.Dust) Put(ref m, q.p, q.k, q.r, new Vector3(0, q.floor, 0), 1, q.c, f); else Put(ref m, q.p, q.k, q.r, q.d, q.len, q.c, f); }
            float t = Application.isPlaying ? Time.time : 1; for (int i = 0; i < lights.Count && m < MAX * 4; i++) { var l = lights[i]; if ((l.p - l.at).sqrMagnitude > 0.04f) { l.at = l.p; l.floor = Ground(l.p); } if (l.k > 0.003f) Put(ref m, l.p, Kind.Glow, l.r, new Vector3(0, l.floor, 0), 1, l.c, l.k * (1 - l.flicker * (0.5f + 0.5f * Mathx.Noise(t * 3.1f, i * 7.7f, 0)))); }
            foreach (var q in beams)
            {
                if (q.k < 0.004f) continue; Vector3 d = q.b - q.a, o = (q.a + q.b) / 2; float len = d.magnitude; d /= len; Vector3 s = Vector3.Cross(d, Vector3.up).normalized, w = Vector3.Cross(s, d); for (int j = 0; j < q.n && m < MAX * 4; j++) { float H(int z) { return Mathx.Hash(j, z, 11); } Put(ref m, o + (s * (2 * H(1) - 1) + w * (1.6f * H(2) - 0.8f)) * q.wide, Kind.Streak, q.wide * (0.10f + 0.42f * H(3) * H(3)), d, len / 2 + 0.6f, q.c, q.k * (0.35f + 0.65f * H(4)) * (0.72f + 0.28f * Mathf.Sin(t * (0.5f + 0.7f * H(5)) + j * 2.1f))); }
            }
            foreach (var h in hoops)
            {
                if (h.k < 0.01f || m > (MAX - 32) * 4) continue; Put(ref m, h.p, Kind.Ring, h.r * 1.06f, h.q * Vector3.forward, 0, new Color(h.c.r, h.c.g, h.c.b, 0.55f), h.k);
                const int N = 28; for (int j = 0; j < N; j++) { float g = Mathx.Hash(j, 3, 9), w = (j + 0.35f * g) * Mathf.PI * 2 / N + t * h.spin, q = h.r * (1 + 0.035f * Mathf.Sin(t * 2.1f + j * 2.4f)); Put(ref m, h.p + h.q * new Vector3(Mathf.Cos(w) * q, Mathf.Sin(w) * q, 0.12f * Mathf.Sin(t * 1.7f + j)), Kind.Bubble, 0.10f + 0.12f * g * g, Vector3.up, 0, h.c, h.k); }
            }
            var cam = Camera.main; var from = cam != null ? cam.transform : eye; if (from != null) Shine(from.position); mesh.SetVertexBufferData(v, 0, 0, m, 0, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices); mesh.SetSubMesh(0, new SubMeshDescriptor(0, m / 4 * 6), MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices);
        }
        // 見る人に近くて強い灯を 8 つ選んで、岩や物の塗り方へ渡す
        static readonly int LP = Shader.PropertyToID("_LampP"), LC = Shader.PropertyToID("_LampC"); readonly Vector4[] lp = new Vector4[8], lc = new Vector4[8]; readonly float[] score = new float[8];
        void Shine(Vector3 eye) { for (int i = 0; i < 8; i++) { score[i] = 0; lp[i] = Vector4.zero; lc[i] = Vector4.zero; } foreach (var l in lights) { if (l.reach <= 0 || l.k < 0.02f) continue; float s = l.k * l.reach / (6 + (l.p - eye).magnitude); int w = 0; for (int i = 1; i < 8; i++) if (score[i] < score[w]) w = i; if (s <= score[w]) continue; score[w] = s; lp[w] = new Vector4(l.p.x, l.p.y, l.p.z, l.reach); lc[w] = l.c * l.k; } Shader.SetGlobalVectorArray(LP, lp); Shader.SetGlobalVectorArray(LC, lc); }
        /// <summary>場所 p に届いている灯の色（人物の塗りに使う）</summary>
        public Color LampAt(Vector3 p) { var c = Color.black; for (int i = 0; i < 8; i++) if (lp[i].w > 0) { float a = Mathf.Clamp01(1 - ((Vector3)lp[i] - p).magnitude / lp[i].w); c += (Color)lc[i] * (a * a); } float m = c.maxColorComponent; return m > 0.001f ? c * ((1 - Mathf.Exp(-m)) / m) : c; }
        void Put(ref int m, Vector3 p, Kind k, float r, Vector3 d, float len, Color c, float f)
        {
            // 明るい色（1 より上）は、濃さ（a）の側へ移して持つ
            float hi = Mathf.Max(1, c.maxColorComponent); var q = new Color32((byte)(255 * Mathf.Clamp01(c.r / hi)), (byte)(255 * Mathf.Clamp01(c.g / hi)), (byte)(255 * Mathf.Clamp01(c.b / hi)), (byte)(255 * Mathf.Clamp01(c.a * hi * f))); var e = new Vector4(d.x, d.y, d.z, len); for (int j = 0; j < 4; j++) v[m++] = new V { p = p, k = new Vector4((j & 1) * 2 - 1, (j >> 1) * 2 - 1, (float)k, r), d = e, c = q };
        }
    }
}
