using System.Collections.Generic;
using System.Runtime.InteropServices;
using Unity.Collections;
using UnityEngine;
using UnityEngine.Rendering;

namespace Tsuru
{
    /// <summary>1 コマごとに組み立てなおす板のまとまり</summary>
    public sealed class Batch
    {
        [StructLayout(LayoutKind.Sequential)] struct V { public Vector3 p; public Color32 c; public Vector3 uv; }
        /// <summary>描かずに、時間だけ進める（検査で、何こまも一度に進めるとき）</summary>
        public static bool mute;
        readonly V[] v; readonly Mesh mesh; int n; readonly int max; public readonly Material mat; readonly RenderParams rp; public int Count { get { return n / 4; } }
        public Batch(int quads, Material m, int layer = 0)
        {
            max = quads * 4; v = new V[max]; mat = m; mesh = new Mesh { hideFlags = HideFlags.DontSave }; mesh.MarkDynamic(); mesh.SetVertexBufferParams(max, new VertexAttributeDescriptor(VertexAttribute.Position), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0)); var I = new ushort[quads * 6]; for (int i = 0; i < quads; i++) { int a = i * 4, b = i * 6; I[b] = (ushort)a; I[b + 1] = (ushort)(a + 1); I[b + 2] = (ushort)(a + 2); I[b + 3] = (ushort)a; I[b + 4] = (ushort)(a + 2); I[b + 5] = (ushort)(a + 3); }
            mesh.SetIndexBufferParams(I.Length, IndexFormat.UInt16); mesh.SetIndexBufferData(I, 0, 0, I.Length); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 4000); rp = new RenderParams(m) { worldBounds = mesh.bounds, shadowCastingMode = ShadowCastingMode.Off, receiveShadows = false };
        }
        public void Begin() { n = 0; }
        public void Quad(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Vector4 t, Color32 ca, Color32 cb, Color32 cc, Color32 cd, float k)
        {
            if (n + 4 > max) return; v[n] = new V { p = a, c = ca, uv = new Vector3(t.x, t.y, k) }; v[n + 1] = new V { p = b, c = cb, uv = new Vector3(t.x, t.w, k) }; v[n + 2] = new V { p = c, c = cc, uv = new Vector3(t.z, t.w, k) }; v[n + 3] = new V { p = d, c = cd, uv = new Vector3(t.z, t.y, k) }; n += 4;
        }
        public void Quad(Vector3 o, Vector3 r, Vector3 u, Vector4 t, Color32 c, float k) { Quad(o - r - u, o - r + u, o + r + u, o + r - u, t, c, c, c, c, k); }
        const MeshUpdateFlags F = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices | MeshUpdateFlags.DontNotifyMeshUsers | MeshUpdateFlags.DontResetBoneBounds;
        public void End() { if (n == 0 || mute) return; mesh.SetVertexBufferData(v, 0, 0, n, 0, F); mesh.SetSubMesh(0, new SubMeshDescriptor(0, n / 4 * 6) { bounds = mesh.bounds, vertexCount = n }, F); Graphics.RenderMesh(rp, mesh, 0, Matrix4x4.identity); }
    }

    /// <summary>技の光、札、花びら、けむり、地面のしるし</summary>
    public sealed class Fx
    {
        public struct Part { public Vector3 p, v, ax; public float s0, s1, rot, spin, t, life, drag, grav, k, over, wide, sway; public Color c; public Vector4 tile; public int mode; }      // mode 0 正面を向く 1 速さの向きにのびる 2 地面に寝る 3 紙（まわりながら舞う） 4 もや（たてに立ち、下のはしは地面にとける） 5 まぶしさ（0 と同じ。壁や床で、まっすぐ切れないように、いちばん上にかさねる）
        struct Arc { public Vector3 o; public float yaw, half, r0, r1, t, dur, life, y, tilt, k, w; public Color c; public Vector4 tile; }
        struct Card { public Vector3 o, d; public float r, t, dur, y, spin, lift, size; public Vector4 tile; public Color c; public bool foe; }
        struct Slab { public Vector3 o; public float yaw, t, w; public Vector4 tile; }
        public struct Mark { public int id, kind; public Vector3 p; public float yaw, r, len, t, dur, w; public Color c; }
        struct Bird { public Vector3 o, d; public float t, dur, far, yaw; public bool foe; }
        readonly Batch glow, paper, glare; readonly Js tile, card; readonly List<Part> part = new List<Part>(1400); readonly List<Arc> arcs = new List<Arc>(); readonly List<Card> cards = new List<Card>(); readonly List<Slab> slabs = new List<Slab>(); public readonly List<Mark> marks = new List<Mark>(); readonly List<Bird> birds = new List<Bird>(); Vector3 R, U, F, eye; float fov = 52, aspect = 1.78f; int hitsNow; float time; public float calm = 1; readonly Dictionary<string, Vector4> memo = new Dictionary<string, Vector4>(); public string air = ""; /// <summary>かがり火など、場所に置いた火（x, y, z, 大きさ）</summary>
        float mistN = 1.6f; public readonly List<Vector4> fires = new List<Vector4>(); public System.Action<Batch> Hands; float airT; public System.Func<Vector3, float> ground;
        public CrowdView crowd; public StageView stage; public Color accent = new Color(1f, 0.72f, 0.30f);

        public Fx(Shader s, Pack p, Texture2D fxTex, Texture2D paperTex)
        {
            tile = p.head["fx"]; card = p.head["paper"]; Material M(Texture2D t, bool solid) { var m = new Material(s) { hideFlags = HideFlags.HideAndDontSave, renderQueue = solid ? 2450 : 3000 }; m.SetTexture("_Tex", t); m.SetFloat("_Solid", solid ? 1 : 0); m.SetFloat("_Src", 1); m.SetFloat("_Dst", solid ? 0 : 10); m.SetFloat("_Zw", solid ? 1 : 0); m.SetFloat("_Bias", solid ? 0 : -1.5f); return m; }
            glow = new Batch(6000, M(fxTex, false)); paper = new Batch(2600, M(paperTex, true)); { var m = M(fxTex, false); m.SetFloat("_Zt", 8); m.renderQueue += 5; glare = new Batch(24, m); }
        }
        public Vector4 T(string n) { if (memo.TryGetValue(n, out var v)) return v; var a = tile[n]; if (a.Count < 4) a = card[n]; v = a.Count < 4 ? new Vector4(0, 0, 0.01f, 0.01f) : new Vector4(a[0].Num, a[1].Num, a[2].Num, a[3].Num); memo[n] = v; return v; }
        public Vector4 CardTile(int i) { return T("c" + (i % 48)); }
        static float Rn(float a, float b) { return Random.Range(a, b); }
        static Color A(Color c, float a) { c.a = a; return c; }
        public void Add(Part p) { if (part.Count < 1400) part.Add(p); }
        public void Clear() { part.Clear(); arcs.Clear(); cards.Clear(); slabs.Clear(); marks.Clear(); birds.Clear(); }

        // ---- 絵の材料 ----
        public void Puff(Vector3 p, Vector3 v, float s0, float s1, float life, Color c, float k, string t = "glow", float over = 0, float drag = 2) { Add(new Part { p = p, v = v, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), over = over, drag = drag, rot = Rn(0, 6.28f), spin = Rn(-1, 1), wide = 1 }); }
        public void Spark(Vector3 p, Vector3 v, float s, float life, Color c, float k, float grav = 6) { Add(new Part { p = p, v = v, s0 = s, s1 = s * 0.2f, life = life, c = c, k = k, tile = T("streak"), mode = 1, drag = 3.2f, grav = grav, wide = 1 }); }
        void Glare(Vector3 p, float s0, float s1, float life, Color c, float k, string t = "burst") { Add(new Part { p = p, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), drag = 2, rot = Rn(0, 6.28f), spin = Rn(-1, 1), wide = 1, mode = 5 }); }
        public void Petals(Vector3 p, int n, float power, float up, Color c, float size = 0.075f) { for (int i = 0; i < n; i++) Add(new Part { p = p + Random.insideUnitSphere * 0.3f, v = Random.insideUnitSphere * power + Vector3.up * up, s0 = size * Rn(0.7f, 1.3f), s1 = size, life = Rn(1.2f, 2.6f), c = c, k = 1.1f, tile = T("petal" + Random.Range(0, 3)), mode = 3, drag = 2.2f, grav = 1.6f, spin = Rn(-5, 5), rot = Rn(0, 6), ax = Random.onUnitSphere, sway = 1.2f, over = 1, wide = 1 }); }
        public void Ground(Vector3 p, float s0, float s1, float life, Color c, float k, string t, float over = 0, float spin = 0) { Add(new Part { p = p + Vector3.up * 0.04f, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), mode = 2, over = over, rot = Rn(0, 6.28f), spin = spin, wide = 1 }); }
        void Slash(Vector3 o, float yaw, float half, float r0, float r1, float dur, float life, Color c, float k, float y, float tilt, float w = 0.55f, string t = "slash") { arcs.Add(new Arc { o = o, yaw = yaw, half = half, r0 = r0, r1 = r1, dur = dur, life = life, c = c, k = k, y = y, tilt = tilt, tile = T(t), w = w }); }
        void Throw(Vector3 o, float yaw, float r, float dur, float y, bool foe, float size, Color c, float lift = 0) { cards.Add(new Card { o = o, d = new Vector3(Mathf.Sin(yaw), 0, Mathf.Cos(yaw)), r = r, dur = dur, y = y, spin = Rn(9, 22), lift = lift, tile = foe ? T("back") : CardTile(Random.Range(0, 48)), size = size, c = c, foe = foe }); }

        static readonly Color GOLD = new Color(1.0f, 0.74f, 0.32f), RED = new Color(1.0f, 0.22f, 0.20f), PINK = new Color(1.0f, 0.55f, 0.70f), CYAN = new Color(0.45f, 0.82f, 1.0f), WHITE = new Color(1, 0.96f, 0.88f), VIOLET = new Color(0.62f, 0.30f, 0.95f), INK = new Color(0.05f, 0.03f, 0.09f), EVIL = new Color(0.85f, 0.10f, 0.34f), NIGHT = new Color(0.32f, 0.40f, 0.75f);

        /// <summary>出来事を、光に直す</summary>
        public void On(in Ev e, World w)
        {
            var p = Hero.U(e.p); bool foe = e.j == 2 && (e.k == E.Fan || e.k == E.Ring || e.k == E.Line || e.k == E.Crane); Color a = foe ? VIOLET : GOLD, b = foe ? EVIL : RED; switch (e.k)
            {
                case E.Fan:
                    {
                        bool big = e.q.z > 5; float y = 1.05f; Slash(p, e.a, e.q.x, e.b * 0.45f, e.b, e.c, 0.20f, a, 2.0f, y, Rn(-0.12f, 0.12f), 0.62f); Slash(p, e.a, e.q.x * 0.92f, e.b * 0.3f, e.b * 0.88f, e.c, 0.15f, b, 1.3f, y - 0.15f, Rn(-0.2f, 0.2f), 0.5f); if (big) Slash(p, e.a, e.q.x, e.b * 0.5f, e.b * 1.04f, e.c, 0.30f, WHITE, 1.6f, y + 0.4f, 0.3f, 0.35f);
                        for (int i = 0; i < e.i; i++) { float u = e.i > 1 ? (float)i / (e.i - 1) * 2 - 1 : 0; Throw(p, e.a + u * e.q.x * 0.9f, e.b * Rn(0.92f, 1.08f), e.c, y + Rn(-0.18f, 0.2f), foe, 0.30f, a, big ? 1.0f : 0); } if (big) Dust(p, e.a, e.b, 6); break;
                    }
                case E.Ring: Slash(p, e.a, 3.1416f, e.b * 0.35f, e.b, e.c, foe ? 0.1f : 0.22f, a, foe ? 1.4f : 1.7f, foe ? 0.35f : 0.95f, 0, foe ? 0.22f : 0.5f, foe ? "wave" : "slash"); if (!foe) Slash(p, e.a + 1.3f, 3.1416f, e.b * 0.3f, e.b * 0.9f, e.c, 0.18f, b, 1.1f, 0.6f, 0, 0.4f); for (int i = 0; i < e.i; i++) Throw(p, e.a + i * 6.2832f / e.i + Rn(-0.1f, 0.1f), e.b * Rn(0.94f, 1.05f), e.c, foe ? 0.5f : 1.0f + Rn(-0.2f, 0.3f), foe, 0.30f, a); if (!foe) Dust(p, 0, e.b, 8); break;
                case E.Line: Throw(p, e.a, e.b, e.c, 1.15f, foe, 0.46f, a); arcs.Add(new Arc { o = p, yaw = e.a, half = -1, r0 = 0, r1 = e.b, dur = e.c, life = 0.22f, c = a, k = 2.4f, y = 1.15f, tile = T("trail"), w = 0.34f }); arcs.Add(new Arc { o = p, yaw = e.a, half = -1, r0 = 0, r1 = e.b, dur = e.c, life = 0.30f, c = b, k = 1.2f, y = 1.15f, tile = T("trail"), w = 0.9f }); break;
                case E.Burst: Puff(p + Vector3.up * 0.9f, Vector3.zero, 1.2f, 4.6f, 0.22f, GOLD, 2.2f, "burst"); Puff(p + Vector3.up * 0.8f, Vector3.zero, 1.6f, 3.4f, 0.16f, WHITE, 2.4f, "glow"); Ground(p, 0.8f, e.b * 2.3f, 0.34f, GOLD, 1.7f, "ring"); Ground(p, 1.2f, e.b * 1.9f, 0.7f, INK, 1, "ink0", 0.8f); for (int i = 0; i < e.i; i++) Throw(p, i * 6.2832f / e.i, e.b * 1.2f, 0.20f, 0.7f + Rn(0, 0.6f), false, 0.30f, GOLD, 1.4f); for (int i = 0; i < 14; i++) Spark(p + Vector3.up * 0.7f, Random.onUnitSphere * Rn(5, 13), 0.22f, Rn(0.2f, 0.45f), GOLD, 2.4f); Dust(p, 0, e.b, 12); Flash(p, GOLD * 3.2f, 7); break;
                case E.Slab: slabs.Add(new Slab { o = p, yaw = e.a, w = e.q.y, tile = T("s" + Random.Range(0, 6)) }); Ground(p, e.q.y * 0.5f, e.q.y * 1.4f, 0.5f, GOLD, 1.5f, "ring2"); for (int i = 0; i < 8; i++) Puff(p + new Vector3(Rn(-1.2f, 1.2f), 0.2f, Rn(-0.6f, 0.6f)), new Vector3(Rn(-2, 2), Rn(1, 4), Rn(-2, 2)), 0.5f, 1.5f, Rn(0.4f, 0.8f), new Color(0.34f, 0.32f, 0.42f), 0.8f, "smoke" + Random.Range(0, 3), 0.7f); Petals(p + Vector3.up, 6, 3, 3, Color.white); Flash(p + Vector3.up, GOLD * 2, 5); break;
                case E.Hit:
                    {
                        if (++hitsNow > 12) break; var d = new Vector3(Mathf.Sin(e.a), 0.25f, Mathf.Cos(e.a)); bool big = e.b > 25; Puff(p, Vector3.zero, big ? 1.1f : 0.6f, big ? 1.9f : 1.0f, 0.10f, WHITE, 2.6f, "star"); for (int i = 0; i < (big ? 7 : 4); i++) Spark(p, (d * Rn(3, 9) + Random.insideUnitSphere * 5), big ? 0.20f : 0.13f, Rn(0.14f, 0.32f), i % 3 == 0 ? RED : GOLD, 2.6f); if (e.i < 20) Add(new Part { p = p, v = d * 2.4f, s0 = 0.35f, s1 = big ? 1.5f : 0.95f, life = 0.26f, c = INK, k = 1, tile = T("ink" + Random.Range(0, 3)), over = 0.9f, drag = 5, rot = Rn(0, 6.3f), wide = 1 }); if (e.i >= 20) Petals(p, 2, 2, 2, new Color(0.5f, 0.42f, 0.55f), 0.06f); break;
                    }
                case E.Block when e.i == 20:      // 渡し守が、札で受けた：札の花が、ひらいて散る
                    { var back = new Vector3(-Mathf.Sin(e.a), 0.35f, -Mathf.Cos(e.a)); Puff(p, Vector3.zero, 0.7f, 2.0f, 0.14f, GOLD, 2.4f, "star"); Puff(p, Vector3.zero, 0.3f, 1.3f, 0.18f, VIOLET, 1.8f, "ring"); for (int i = 0; i < 9; i++) Spark(p, back * Rn(3, 8) + Random.insideUnitSphere * 5, 0.15f, Rn(0.16f, 0.34f), i % 3 == 0 ? VIOLET : GOLD, 2.5f); for (int i = 0; i < 3; i++) Throw(p - Vector3.up * p.y + Vector3.up * ground(p), e.a + Mathf.PI + Rn(-1.1f, 1.1f), Rn(1.4f, 2.6f), 0.26f, 1.25f, true, 0.20f, VIOLET, 0.6f); Flash(p, GOLD * 1.5f, 3.5f); break; }
                case E.Clash:      // 札くらべ：二羽の鶴が、まん中でぶつかる
                    { var d = new Vector3(Mathf.Sin(e.a), 0, Mathf.Cos(e.a)); var g = new Vector3(p.x, ground(p), p.z); if (e.i < 3) { Glare(p, 1.6f, 9, 0.28f, new Color(1, 0.90f, 0.74f), 1.3f); Puff(p, Vector3.zero, 1.2f, 5, 0.22f, GOLD, 2.2f, "star"); } Puff(p, Vector3.zero, 2, 7, 0.5f, VIOLET, 0.8f, "glow"); Ground(g, 1, 22, 0.7f, GOLD, 2.2f, "ring"); Ground(g, 0.6f, 15, 0.9f, VIOLET, 1.7f, "ring2"); for (int i = 0; i < 44; i++) { bool ours = i % 2 == 0; Spark(p, (ours ? d : -d) * Rn(4, 15) + Random.insideUnitSphere * 9, 0.26f, Rn(0.3f, 0.8f), ours ? GOLD : VIOLET, 2.6f); } for (int i = 0; i < 22; i++) Throw(g, i * 0.2856f + Rn(-0.1f, 0.1f), Rn(4, 11), Rn(0.36f, 0.6f), Rn(0.8f, 2.4f), i % 2 == 1, 0.36f, i % 2 == 1 ? VIOLET : GOLD, 2); Petals(p, 60, 9, 4, Color.white, 0.09f); if (e.i < 3) Flash(p, new Color(3.2f, 2.6f, 2.4f), 16); break; }
                case E.Block: Puff(p + new Vector3(0, 0.1f, 0), Vector3.zero, 0.5f, 0.9f, 0.09f, CYAN, 2, "star"); for (int i = 0; i < 4; i++) Spark(p, Random.onUnitSphere * Rn(3, 7), 0.10f, 0.2f, CYAN, 2.2f); break;
                case E.Break: Puff(p, Vector3.zero, 1.4f, 4.4f, 0.28f, GOLD, 2.2f, "burst"); for (int i = 0; i < 18; i++) Spark(p, Random.onUnitSphere * Rn(4, 13), 0.2f, Rn(0.25f, 0.6f), i % 2 == 0 ? GOLD : WHITE, 2.4f); Ground(new Vector3(p.x, ground(p), p.z), 0.6f, 5, 0.4f, GOLD, 1.5f, "ring"); Flash(p, GOLD * 2.4f, 6); break;
                case E.Ferry:
                    {
                        var v = Hero.U(e.q); crowd.cranes.Add(new CrowdView.Crane { p = p, v = v * 0.2f + Vector3.up * 1.2f, yaw = Rn(0, 6.28f), life = Rn(1.9f, 2.9f), scale = e.i == 4 || e.i == 8 ? 0.95f : 0.52f, glow = 0.5f, phase = Rn(0, 9), fold = 0 }); Puff(p, Vector3.up * 0.6f, 0.4f, 1.3f, 0.30f, WHITE, 0.95f, "glow"); if (hitsNow < 16) { for (int i = 0; i < 3; i++) Puff(p + Random.insideUnitSphere * 0.3f, Random.insideUnitSphere * 1.2f + Vector3.up * 0.6f, 0.25f, 0.8f, Rn(0.3f, 0.6f), new Color(0.25f, 0.22f, 0.36f), 0.8f, "smoke" + Random.Range(0, 3), 0.6f); Petals(p, 3, 1.6f, 1.4f, Color.white, 0.06f); } break;
                    }
                case E.Chain: Ground(p, 1, 16, 0.8f, GOLD, 1.8f, "ring"); Glare(p + Vector3.up, 2, 7, 0.34f, WHITE, 1.2f); Flash(p + Vector3.up, GOLD * 4, 12); break;
                case E.Rise: Ground(new Vector3(p.x, ground(p), p.z), 0.4f, 1.5f, 0.9f, INK, 1, "ink" + Random.Range(0, 3), 0.85f); if (hitsNow < 10) for (int i = 0; i < 2; i++) Puff(p + new Vector3(Rn(-0.3f, 0.3f), 0.3f, Rn(-0.3f, 0.3f)), Vector3.up * Rn(0.6f, 1.6f), 0.4f, 1.1f, Rn(0.5f, 0.9f), new Color(0.12f, 0.09f, 0.20f), 0.9f, "smoke" + Random.Range(0, 3), 0.75f); break;
                case E.Glint: Puff(p + new Vector3(0, e.i < 0 ? 0.5f : 0.55f, 0) - F * 0.4f, Vector3.zero, 0.25f, 1.25f, 0.24f, e.i < 0 ? VIOLET : RED, 2.8f, "star"); break;
                case E.Mark: marks.Add(new Mark { id = e.i, kind = e.j, p = p, yaw = e.a, r = e.j == 1 ? 0.95f : e.j == 5 ? e.q.x : e.j == 6 ? e.q.x : e.b, len = e.b, dur = e.c, c = EVIL }); break;
                case E.Call: marks.Add(new Mark { id = e.i, kind = 7, p = p, r = e.a, dur = e.b, c = VIOLET }); break;
                case E.Called: Ground(p, e.a * 0.5f, e.a * 2.1f, 0.35f, VIOLET, 1.8f, "ring"); Ground(p, e.a * 2, e.a * 2.05f, 0.5f, VIOLET, 1.4f, "seal"); for (int i = marks.Count - 1; i >= 0; i--) if (marks[i].id == e.i && marks[i].kind == 7) marks.RemoveAt(i); break;
                case E.Swipe: if (e.i == 100) { break; } Slash(p, e.a, e.i == 4 || e.i == 8 ? 0.9f : 0.5f, e.b * 0.4f, e.b, 0.12f, 0.16f, e.i == 4 || e.i == 8 ? EVIL : NIGHT, 1.5f, 1.05f, 0.1f, 0.4f); break;
                case E.Boom: Puff(p, Vector3.zero, e.a * 0.6f, e.a * 2.2f, 0.24f, new Color(1, 0.55f, 0.2f), 2.6f, "burst"); for (int i = 0; i < 9; i++) Puff(p + Random.insideUnitSphere * 0.5f, Random.onUnitSphere * Rn(1.5f, 4.5f), 0.6f, 1.5f, Rn(0.3f, 0.7f), new Color(1, 0.42f, 0.12f), 1.4f, "flame" + Random.Range(0, 3)); for (int i = 0; i < 10; i++) Spark(p, Random.onUnitSphere * Rn(4, 11), 0.16f, Rn(0.3f, 0.6f), GOLD, 2.4f); Flash(p, new Color(4, 1.8f, 0.6f), 7); break;
                case E.Swat: Puff(p, Vector3.zero, 0.6f, 1.6f, 0.14f, WHITE, 2.6f, "star"); for (int i = 0; i < 6; i++) Spark(p, Random.onUnitSphere * Rn(4, 9), 0.14f, 0.25f, GOLD, 2.4f); break;
                case E.ShotEnd: for (int i = 0; i < 4; i++) Spark(p, Random.onUnitSphere * Rn(1, 4), 0.09f, 0.25f, e.i == 1 ? new Color(1, 0.5f, 0.2f) : e.i == 2 ? VIOLET : WHITE, 1.8f); break;
                case E.Dodge: for (int i = 0; i < 7; i++) Puff(p + new Vector3(Rn(-0.2f, 0.2f), 0.15f, Rn(-0.2f, 0.2f)), new Vector3(-Mathf.Sin(e.a), 0.3f, -Mathf.Cos(e.a)) * Rn(1, 3), 0.25f, 0.75f, Rn(0.25f, 0.5f), new Color(0.45f, 0.45f, 0.62f), 0.7f, "smoke" + Random.Range(0, 3), 0.35f); break;
                case E.Perfect: Ground(p, 0.6f, 9, 0.5f, PINK, 1.8f, "ring"); Puff(p + Vector3.up, Vector3.zero, 0.8f, 3.4f, 0.22f, WHITE, 1.9f, "star"); Petals(p + Vector3.up, 22, 5, 2, Color.white); Flash(p + Vector3.up, PINK * 3, 6); break;
                case E.Hurt: if (e.i == 2) { Puff(p, Vector3.zero, 0.8f, 2.4f, 0.4f, VIOLET, 1.6f, "seal"); break; } Puff(p, Vector3.zero, 0.8f, 1.8f, 0.14f, RED, 2.4f, "star"); for (int i = 0; i < 9; i++) Spark(p, new Vector3(Mathf.Sin(e.a), 0.4f, Mathf.Cos(e.a)) * Rn(2, 7) + Random.insideUnitSphere * 3, 0.16f, 0.35f, RED, 2.2f); Petals(p, 8, 3, 2, new Color(1, 0.4f, 0.45f)); break;
                case E.Shield: Puff(p, Vector3.zero, 1.6f, 3.6f, 0.35f, PINK, 1.8f, "seigaiha"); Petals(p, 34, 6, 2, Color.white); Ground(p - Vector3.up, 0.8f, 8, 0.45f, PINK, 1.8f, "ring"); Flash(p, PINK * 3.4f, 7); break;
                case E.Card: if (e.j < 0) break; Puff(p + Vector3.up * 1.1f, Vector3.zero, 0.5f, 2.6f, 0.4f, GOLD, 1.7f, "burst"); Ground(p, 0.5f, 3.4f, 0.5f, GOLD, 1.5f, "ring2"); Petals(p + Vector3.up, 10, 2, 3, Color.white); break;
                case E.Heal: for (int i = 0; i < 12; i++) Puff(p + new Vector3(Rn(-0.4f, 0.4f), Rn(0, 1), Rn(-0.4f, 0.4f)), Vector3.up * Rn(0.8f, 2), 0.12f, 0.05f, Rn(0.6f, 1.1f), new Color(1, 0.8f, 0.4f), 2, "glow", 0, 0.5f); Ground(p, 0.4f, 2.6f, 0.5f, new Color(1, 0.8f, 0.4f), 1.3f, "ring"); break;
                case E.Pick: if (e.i > 0) Puff(p, Vector3.up, 0.3f, 1.5f, 0.25f, GOLD, 2, "star"); break;
                case E.Memory: Puff(p, Vector3.up * 0.3f, 0.6f, 4, 0.7f, GOLD, 1.5f, "burst"); Petals(p, 26, 3, 3, Color.white); break;
                case E.Yaku: Ground(p, 0.6f, 5, 0.6f, foe ? VIOLET : WHITE, 1.5f, "crest", 0, 1.5f); Puff(p + Vector3.up * 1.2f, Vector3.zero, 0.6f, 2.8f, 0.3f, WHITE, 1.7f, "star"); break;
                case E.Crane: birds.Add(new Bird { o = p, d = new Vector3(Mathf.Sin(e.a), 0, Mathf.Cos(e.a)), dur = e.c, far = e.b, yaw = e.a, foe = foe }); Flash(p + Vector3.up, (foe ? VIOLET : WHITE) * 3, 8); if (!foe && e.i >= 2) { Ground(p, 1, 30, 1.2f, CYAN, 1.2f, "ring"); } break;
                case E.SankoHit: Ground(p, 2, 60, 1.0f, GOLD, 2.6f, "ring"); Ground(p, 1, 44, 1.3f, PINK, 1.9f, "ring2"); Glare(p + Vector3.up * 1.5f, 3, 20, 0.40f, new Color(1, 0.90f, 0.74f), 1.1f); Petals(p + Vector3.up * 2, 170, 13, 5, Color.white, 0.10f); for (int i = 0; i < 60; i++) Spark(p + Vector3.up, Random.onUnitSphere * Rn(6, 24), 0.32f, Rn(0.4f, 1.0f), i % 2 == 0 ? GOLD : PINK, 2.6f); Flash(p + Vector3.up * 2, new Color(3.6f, 2.8f, 2.0f), 28); for (int i = 0; i < 26; i++) Throw(p, i * 0.2417f, Rn(8, 18), 0.5f, Rn(0.6f, 3), false, 0.42f, GOLD, 2); break;
                case E.Slam: Ground(p, 1.5f, e.a * 2.6f, 0.45f, EVIL, 2, "ring"); Ground(p, e.a * 1.6f, e.a * 2.1f, 1.8f, INK, 1, "crack", 0.9f); for (int i = 0; i < 26; i++) { float an = Rn(0, 6.28f); Puff(p + new Vector3(Mathf.Sin(an), 0.1f, Mathf.Cos(an)) * 1.6f, new Vector3(Mathf.Sin(an) * Rn(2, 6), Rn(0.6f, 3), Mathf.Cos(an) * Rn(2, 6)), 0.7f, 2.1f, Rn(0.5f, 1), new Color(0.22f, 0.19f, 0.30f), 0.9f, "smoke" + Random.Range(0, 3), 0.75f); } break;
                case E.Stroke: { var f = new Vector3(Mathf.Sin(e.a), 0, Mathf.Cos(e.a)); for (int i = -14; i <= 14; i++) { var q = p + f * i * 0.9f; if (i % 2 == 0) Puff(q + Vector3.up * 0.5f, Vector3.up * Rn(3, 7), 0.6f, 1.9f, Rn(0.3f, 0.6f), INK, 1, "ink" + Random.Range(0, 3), 0.95f); Spark(q, Vector3.up * Rn(4, 10) + Random.insideUnitSphere * 2, 0.2f, 0.4f, EVIL, 2.2f); } break; }
                case E.Plate: for (int i = 0; i < 6; i++) crowd.cranes.Add(new CrowdView.Crane { p = p + Random.insideUnitSphere * 0.6f, v = Random.insideUnitSphere * 2, yaw = Rn(0, 6.28f), life = Rn(2, 3.2f), scale = 0.6f, glow = 0.6f, phase = Rn(0, 9), fold = 0 }); Puff(p, Vector3.zero, 1, 4.5f, 0.3f, GOLD, 2, "burst"); Petals(p, 14, 4, 2, new Color(0.75f, 0.6f, 0.4f), 0.10f); break;
                case E.Flock: { for (int i = 0; i < e.i; i++) { var d = Random.insideUnitCircle; var o = p + new Vector3(d.x * e.a, Rn(0, e.b), d.y * e.a); var to = Hero.U(e.q) + new Vector3(Rn(-1, 1), Rn(-1, 1) * 0.55f, Rn(-1, 1)) * (6 + e.a * 0.9f); crowd.cranes.Add(new CrowdView.Crane { p = o, v = Random.insideUnitSphere * 0.6f + Vector3.up * Rn(0.4f, 1.6f), yaw = Rn(0, 6.28f), life = Rn(16, 24), scale = Rn(0.36f, 0.6f), glow = 0.5f, phase = Rn(0, 9), fold = Rn(-2.2f, 0.4f), k = 1, to = to }); } break; }
                case E.Paper: { crowd.cranes.Add(new CrowdView.Crane { p = p, v = Vector3.up * 0.35f, yaw = e.a, life = 30, scale = 1.15f, glow = 0.9f, phase = 0, fold = -0.5f, k = 2, to = Hero.U(e.q) }); Petals(p, 40, 1.8f, 1.2f, Color.white, 0.07f); Puff(p, Vector3.zero, 0.8f, 3.6f, 1.2f, new Color(1, 0.86f, 0.62f), 1.1f, "glow"); for (int i = 0; i < 26; i++) Puff(p + Random.insideUnitSphere * 0.6f, Vector3.up * Rn(0.2f, 1.0f) + Random.insideUnitSphere * 0.4f, 0.07f, 0.02f, Rn(1.4f, 3.0f), new Color(1, 0.84f, 0.55f), 2.2f, "glow", 0, 0.4f); break; }
                case E.Bars: if (e.i == 0 && e.j == 0 && e.s != null) { var ba = w.field.GetBar(e.s); if (ba != null) for (int i = 0; i < 16; i++) { var q = new Vector3(Mathf.Lerp(ba.ax, ba.bx, (i + 0.5f) / 16), 0, Mathf.Lerp(ba.az, ba.bz, (i + 0.5f) / 16)); q.y = ground(q) + 1.7f + Rn(-0.2f, 0.3f); Petals(q, 2, 1.3f, 1.4f, Color.white, 0.09f); Puff(q, Vector3.up * 0.3f, 0.5f, 1.5f, 0.7f, new Color(1, 0.86f, 0.6f), 0.8f, "glow"); } } break;
                case E.Down: if (hitsNow < 8) Puff(p + Vector3.up * 0.1f, Vector3.up * 0.4f, 0.4f, 1.3f, 0.45f, new Color(0.3f, 0.28f, 0.4f), 0.7f, "smoke0", 0.5f); break;
            }
        }
        void Flash(Vector3 p, Color c, float r) { stage.Flash(p + Vector3.up * 0.4f, c, r); }
        void Dust(Vector3 p, float yaw, float r, int n) { for (int i = 0; i < n; i++) { float a = Rn(0, 6.28f); var d = new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)); Puff(p + d * r * Rn(0.3f, 0.7f) + Vector3.up * 0.12f, d * Rn(1, 3.5f) + Vector3.up * Rn(0.1f, 0.7f), 0.35f, 1.2f, Rn(0.3f, 0.6f), new Color(0.38f, 0.36f, 0.46f), 0.75f, "smoke" + Random.Range(0, 3), 0.4f); } }

        // ---- 毎コマ ----
        public void Draw(World w, Camera cam, float dt, float sdt)
        {
            time += dt; hitsNow = 0; var tr = cam.transform; eye = tr.position; fov = cam.fieldOfView; aspect = cam.aspect; R = tr.right; U = tr.up; F = tr.forward; { float n = Vector3.Distance(eye, Hero.U(w.hero.p) + Vector3.up * 1.3f); if (w.rival.on) n = Mathf.Min(n, Vector3.Distance(eye, Hero.U(w.rival.p) + Vector3.up * 1.3f)); mistN = w.cam.cine && n < 6 ? Mathf.Max(1.6f, n + 0.1f) : 1.6f; } glow.Begin(); paper.Begin(); glare.Begin(); Shadows(w); Marks(w, sdt); for (int i = part.Count - 1; i >= 0; i--)
            {
                var p = part[i]; p.t += dt; if (p.t >= p.life) { part[i] = part[part.Count - 1]; part.RemoveAt(part.Count - 1); continue; } float dr = Mathf.Exp(-p.drag * dt); p.v *= dr; p.v.y -= p.grav * dt; if (p.sway > 0) { p.v.x += Mathf.Sin(time * 2.1f + p.rot * 3) * p.sway * dt; p.v.z += Mathf.Cos(time * 1.7f + p.rot * 5) * p.sway * dt; if (p.v.y < -0.85f) p.v.y = -0.85f; } p.p += p.v * dt; p.rot += p.spin * dt; part[i] = p; float u = p.t / p.life, s = p.mode == 3 ? p.s0 : Mathf.Lerp(p.s0, p.s1, 1 - (1 - u) * (1 - u)), al = p.over > 0 ? Mathf.Min(1, (1 - u) * 2.2f) * Mathf.Min(1, p.t * 14) : (1 - u) * (1 - u * 0.3f); var c = p.c;
                if (p.mode == 3) { float e = u > 0.82f ? (1 - u) / 0.18f : 1; var q = Quaternion.AngleAxis(p.rot * Mathf.Rad2Deg, p.ax); paper.Quad(p.p, q * Vector3.right * s * e, q * Vector3.up * s * e * p.wide, p.tile, A(c, 1), p.k); continue; }
                Color32 C = new Color(c.r * al, c.g * al, c.b * al, p.over * al); if (p.mode == 1) { float l = p.v.magnitude; var d = l > 0.01f ? p.v / l : U; var side = Vector3.Cross(d, p.p - eye).normalized; glow.Quad(p.p, d * (s * (0.6f + l * 0.13f)), side * (s * 0.16f), p.tile, C, p.k); } else if (p.mode == 4) { float md = Vector3.Distance(p.p, eye); al = Mathf.Min(1, p.t * 0.7f) * Mathf.Min(1, (p.life - p.t) * 0.6f) * Mathf.Clamp01((md - mistN) / (mistN > 1.7f ? 1.6f : 3.2f)); C = new Color(c.r * al, c.g * al, c.b * al, p.over * al); Color32 Z = new Color(0, 0, 0, 0); var hr = R * s * 0.5f; var up = Vector3.up * s * p.wide; var b0 = p.p - Vector3.up * 0.1f; glow.Quad(b0 - hr, b0 - hr + up, b0 + hr + up, b0 + hr, p.tile, Z, C, C, Z, p.k); } else if (p.mode == 2) { float cs = Mathf.Cos(p.rot) * s * 0.5f, sn = Mathf.Sin(p.rot) * s * 0.5f; Floor(p.p, new Vector3(cs, 0, sn), new Vector3(-sn, 0, cs), p.tile, C, p.k, 0.05f); } else { float cs = Mathf.Cos(p.rot) * s * 0.5f, sn = Mathf.Sin(p.rot) * s * 0.5f; (p.mode == 5 ? glare : glow).Quad(p.p, R * cs + U * sn, U * cs - R * sn, p.tile, C, p.k); }
            }
            Arcs(sdt); Cards(sdt); Slabs(sdt, w.field.ceil); Birds(sdt); Shots(w); Fires(w); Items(w); Air(w, dt); Dark(w); Way(w); Rising(w, dt); if (Hands != null) Hands(paper); glow.End(); paper.End(); glare.End();
        }
        float riseT;
        /// <summary>最後の 1 人を渡すあいだ：体の内がわから、光の粒と花びらがのぼる</summary>
        void Rising(World w, float dt) { float g = w.rival.on ? w.rival.glow : 0; if (g < 0.02f) return; riseT += dt * (8 + 60 * g); while (riseT > 1) { riseT -= 1; var p = Hero.U(w.rival.p) + new Vector3(Rn(-0.28f, 0.28f), Rn(0.1f, 1.5f), Rn(-0.28f, 0.28f)); Puff(p, Vector3.up * Rn(0.3f, 0.9f), 0.05f, 0.02f, Rn(1.2f, 2.4f), new Color(1, 0.84f, 0.55f), 2.0f, "glow", 0, 0.3f); if (Random.value < 0.16f * g) Petals(p, 1, 0.3f, 0.9f, Color.white, 0.06f); } }
        void Shadows(World w)
        {
            var t = T("shadow"); var c = new Color(0, 0, 0, 0.62f); void S(Vector3 p, float r, float k) { glow.Quad(p + Vector3.up * 0.03f, new Vector3(r, 0, 0), new Vector3(0, 0, r), t, new Color(0.01f, 0.01f, 0.03f, 0.62f * k), 1); }
            foreach (var o in w.crowd.f) { if (!o.on || o.dying && o.t > o.aim * 0.6f) continue; var p = Hero.U(o.p); if ((p - eye).sqrMagnitude > 900) continue; float g = ground(p), h = Mathf.Max(0, p.y - g); S(new Vector3(p.x, g, p.z), o.k.r * 1.7f * o.scale, Mathf.Clamp01(1 - h * 0.25f) * (o.st == Foe.St.Rise ? Mathf.Clamp01(o.t * 2) : 1)); }
            S(Hero.U(w.hero.p), 0.42f, 0.8f); if (w.rival.on) S(Hero.U(w.rival.p), 0.42f, 0.8f * (1 - w.rival.veil));
        }
        void Arcs(float dt)
        {
            for (int i = arcs.Count - 1; i >= 0; i--)
            {
                var a = arcs[i]; a.t += dt; arcs[i] = a; if (a.t > a.dur + a.life) { arcs.RemoveAt(i); continue; } float u = Mathf.Clamp01(a.t / a.dur); u = 1 - (1 - u) * (1 - u); float fade = Mathf.Clamp01(1 - (a.t - a.dur * 0.5f) / (a.life + a.dur * 0.5f)); fade *= fade; float r1 = Mathf.Lerp(a.r0, a.r1, u); Color32 C = new Color(a.c.r * fade, a.c.g * fade, a.c.b * fade, 0);
                if (a.half < 0) { var d = new Vector3(Mathf.Sin(a.yaw), 0, Mathf.Cos(a.yaw)); var p0 = a.o + Vector3.up * a.y + d * Mathf.Max(0, r1 * 0.1f + (a.t > a.dur ? (a.t - a.dur) / a.life * a.r1 * 0.6f : 0)); var p1 = a.o + Vector3.up * a.y + d * r1; var side = Vector3.Cross(d, (p0 + p1) * 0.5f - eye).normalized * a.w; glow.Quad(p0 - side, p0 + side, p1 + side, p1 - side, a.tile, C, C, C, C, a.k); continue; }
                int n = a.half > 3 ? 28 : Mathf.Max(5, (int)(a.half * 11)); float w = a.w * r1 * 0.55f + 0.15f, open = a.half * Mathf.Clamp01(u * 1.6f); Vector3 b0 = default, b1 = default; for (int k = 0; k <= n; k++) { float v = (float)k / n, an = a.yaw + (v * 2 - 1) * open; var d = new Vector3(Mathf.Sin(an), 0, Mathf.Cos(an)); float y = a.y + a.tilt * (v * 2 - 1) * r1 * 0.4f; var q1 = a.o + d * r1 + Vector3.up * y; var q0 = a.o + d * Mathf.Max(0.1f, r1 - w) + Vector3.up * (y - 0.05f); if (k > 0) { float x0 = Mathf.Lerp(a.tile.x, a.tile.z, (k - 1f) / n), x1 = Mathf.Lerp(a.tile.x, a.tile.z, v); glow.Quad(b0, b1, q1, q0, new Vector4(x0, a.tile.y, x1, a.tile.w), C, C, C, C, a.k); } b0 = q0; b1 = q1; }
            }
        }
        void Cards(float dt)
        {
            var tl = T("trail"); for (int i = cards.Count - 1; i >= 0; i--)
            {
                var c = cards[i]; c.t += dt; cards[i] = c; float rest = 0.42f; if (c.t > c.dur + rest) { cards.RemoveAt(i); continue; } float u = Mathf.Clamp01(c.t / c.dur), e = 1 - (1 - u) * (1 - u), a = Mathf.Max(0, c.t - c.dur); var p = c.o + c.d * (0.5f + (c.r - 0.5f) * e + a * 2.2f) + Vector3.up * (c.y + c.lift * e * u + a * 0.5f - a * a * 7); float s = c.size * 0.5f * (a > 0.25f ? Mathf.Clamp01((rest - a) / 0.17f) : 1); var side = Vector3.Cross(Vector3.up, c.d); float an = c.t * c.spin; var r = side * Mathf.Cos(an) + c.d * Mathf.Sin(an); var f = c.d * Mathf.Cos(an) - side * Mathf.Sin(an); if (a > 0) { var q = Quaternion.AngleAxis(a * 700, r); f = q * f; } paper.Quad(p, r * s * 0.66f, (f * 0.94f + Vector3.up * 0.25f) * s, c.tile, Color.white, c.foe ? 0.9f : 1.35f);
                if (u < 1 || a < 0.12f) { float k = a > 0 ? 1 - a / 0.12f : 1; Color32 C = new Color(c.c.r * k, c.c.g * k, c.c.b * k, 0), Z = new Color(0, 0, 0, 0); var b = p - c.d * Mathf.Min(1.7f, c.r * e); var sd = Vector3.Cross(c.d, p - eye).normalized * (s * 0.62f); glow.Quad(b - sd * 0.3f, b + sd * 0.3f, p + sd, p - sd, tl, Z, Z, C, C, 1.7f); }
            }
        }
        void Slabs(float dt, float ceil)
        {
            for (int i = slabs.Count - 1; i >= 0; i--)
            {
                var s = slabs[i]; s.t += dt; slabs[i] = s; s.w = Mathf.Min(s.w, Mathf.Max(1.6f, (ceil - s.o.y - 0.25f) / 1.6f)); if (s.t > 0.95f) { Petals(s.o + Vector3.up * 1.6f, 9, 2.4f, 1, Color.white); slabs.RemoveAt(i); continue; } float up = s.t < 0.09f ? s.t / 0.09f : 1, b = 1 + 0.12f * Mathf.Sin(Mathf.Min(s.t, 0.4f) * 18) * Mathf.Exp(-s.t * 9), hh = s.w * 0.72f * up * b, gone = Mathf.Clamp01((s.t - 0.62f) / 0.33f); var f = new Vector3(Mathf.Sin(s.yaw), 0, Mathf.Cos(s.yaw)); var r = new Vector3(f.z, 0, -f.x) * (s.w * 0.48f); var u = (Vector3.up + f * 0.22f).normalized * hh * (1 - gone); var o = s.o + u; paper.Quad(o, r * (1 - gone * 0.4f), u, s.tile, Color.white, 1.02f + 2.4f * Mathf.Clamp01(1 - s.t / 0.12f)); float g = Mathf.Clamp01(1 - s.t / 0.4f); Color32 C = new Color(1f * g, 0.7f * g, 0.3f * g, 0); glow.Quad(o - f * 0.05f, r * 1.7f, u * 1.35f, T("glow"), C, 1.5f);
            }
        }
        void Birds(float dt)
        {
            for (int i = birds.Count - 1; i >= 0; i--)
            {
                var b = birds[i]; b.t += dt; birds[i] = b; if (b.t > b.dur + 0.5f) { birds.RemoveAt(i); continue; } float u = Mathf.Clamp01(b.t / b.dur), e = 1 - (1 - u) * (1 - u), fade = Mathf.Clamp01((b.dur + 0.5f - b.t) / 0.5f); var p = b.o + b.d * (0.8f + b.far * e) + Vector3.up * (1.25f + 1.4f * u * u); var col = b.foe ? VIOLET : WHITE; float flap = Mathf.Sin(b.t * 17) * 0.55f; var side = Vector3.Cross(Vector3.up, b.d); Color32 C = new Color(col.r * fade, col.g * fade, col.b * fade, 0), Z = new Color(0, 0, 0, 0); var wt = T("wing");
                for (int s = -1; s <= 1; s += 2) { var a = (side * s * Mathf.Cos(flap) + Vector3.up * Mathf.Sin(flap)); glow.Quad(p - b.d * 1.1f, p + b.d * 0.9f, p + b.d * 0.55f + a * 3.0f, p - b.d * 1.6f + a * 2.7f, wt, C, C, C, C, 2.1f); } glow.Quad(p, b.d * 1.9f, Vector3.Cross(b.d, p - eye).normalized * 0.42f, T("bird"), C, 2.3f); var tl = T("trail"); var q = b.o + b.d * 0.8f + Vector3.up * 1.2f; var sd = Vector3.Cross(b.d, p - eye).normalized; glow.Quad(q - sd * 0.5f, q + sd * 0.5f, p + sd * 1.5f, p - sd * 1.5f, tl, Z, Z, C, C, 1.5f); glow.Quad(p, R * 2.6f, U * 2.6f, T("glow"), new Color(col.r * 0.5f * fade, col.g * 0.5f * fade, col.b * 0.55f * fade, 0), 1.0f); if (u < 1) for (int k = 0; k < 2; k++) { Add(new Part { p = p + Random.insideUnitSphere * 1.1f, v = Random.insideUnitSphere * 1.2f, s0 = 0.11f, s1 = 0.1f, life = Rn(0.7f, 1.4f), c = Color.white, k = 1.4f, tile = T("feather"), mode = 3, drag = 1.6f, grav = 0.8f, spin = Rn(-4, 4), ax = Random.onUnitSphere, sway = 1, over = 1, wide = 1 }); }
            }
        }
        void Marks(World w, float dt)
        {
            for (int i = marks.Count - 1; i >= 0; i--)
            {
                var m = marks[i]; m.t += dt; if (m.id >= 0 && m.id < 100 && m.kind != 7) { bool live = false; foreach (var o in w.crowd.f) if (o.on && !o.dying && o.id == m.id && o.st == Foe.St.Wind) { live = true; if (m.t < m.dur * 0.7f) { m.p = Hero.U(o.p); m.yaw = o.yaw; } break; } if (!live && m.t < m.dur) { marks.RemoveAt(i); continue; } } if (m.kind == 7 && m.id < 100) { bool live = false; foreach (var o in w.crowd.f) if (o.on && !o.dying && o.id == m.id && o.st == Foe.St.Call) live = true; if (!live) { marks.RemoveAt(i); continue; } } if (m.kind == 3 && m.id >= 100) m.p = Hero.U(w.markAt[m.id - 100]); if (m.id == -1 && (!w.rival.fight || w.rival.st != Rival.St.Wind && w.rival.st != Rival.St.Atk)) { marks.RemoveAt(i); continue; } if (m.t > m.dur + (m.kind == 6 ? 4.2f : 0.08f)) { marks.RemoveAt(i); continue; } marks[i] = m;
                float u = Mathf.Clamp01(m.t / m.dur), on = Mathf.Clamp01(m.t * 7), pul = 0.8f + 0.2f * Mathf.Sin(m.t * 20); var p = new Vector3(m.p.x, ground(m.p) + 0.06f, m.p.z); var f = new Vector3(Mathf.Sin(m.yaw), 0, Mathf.Cos(m.yaw)); var r = new Vector3(f.z, 0, -f.x); Color32 C = new Color(m.c.r * on, m.c.g * on, m.c.b * on, 0), D = new Color(m.c.r * 0.45f * on, m.c.g * 0.45f * on, m.c.b * 0.45f * on, 0.25f * on);
                switch (m.kind)
                {
                    case 1: Strip(p, f, r, m.len, 1.0f, D, 1, "mark"); Strip(p, f, r, m.len * u, 1.0f, C, 1.2f * pul, "mark"); break;
                    case 2: Fan(p, m.yaw, 0.9f, m.r * 1.05f, D, 1); Fan(p, m.yaw, 0.9f, m.r * 1.05f * u, C, 1.1f * pul); break;
                    case 0: case 3: { Color32 K = new Color(0.03f * on, 0, 0.02f * on, (0.30f + 0.45f * u) * on), H = new Color(1.0f * on, 0.16f * on, 0.26f * on, 0.30f * on); Floor(p, f * m.r * 1.12f, r * m.r * 1.12f, T("shadow"), K, 1); Floor(p, f * m.r, r * m.r, T("circle"), H, 1.7f); Floor(p, f * m.r, r * m.r, T("ringThin"), H, 2.4f * pul); Floor(p, f * m.r * u, r * m.r * u, T("circle"), new Color(1.0f * on, 0.30f * on, 0.20f * on, 0), 2.0f * pul); break; }
                    case 4: Strip(p, f, r, m.len, 1.8f, new Color(0.62f * on, 0.06f * on, 0.18f * on, 0.42f * on), 1.3f, "mark"); Strip(p, f, r, m.len * u, 1.8f, new Color(1.0f * on, 0.22f * on, 0.26f * on, 0.1f * on), 1.7f * pul, "mark"); break;
                    case 5: Strip(p - f * 14, f, r, 28, m.r, D, 1, "mark"); Strip(p - f * 14 * u, f, r, 28 * u, m.r * 0.7f, C, 1.3f * pul, "mark"); break;
                    case 6: { var q = p - f * m.len * 0.5f; if (m.t < m.dur) { Strip(q, f, r, m.len, m.r, new Color(0.5f, 0.12f, 0.02f, 0.2f), 1, "mark"); Strip(q, f, r, m.len * u, m.r, new Color(1, 0.35f, 0.08f, 0), 1.2f * pul, "mark"); } else { for (int k = 0; k < 13; k++) { float an = time * 9 + k * 2.4f; var o = q + f * (m.len * (k + 0.5f) / 13) + r * Mathf.Sin(k * 5.1f) * m.r * 0.5f; float hh = 1.0f + 0.25f * Mathf.Sin(an); glow.Quad(o + Vector3.up * hh * 0.8f, R * 0.75f, Vector3.up * hh, T("flame" + (((int)(time * 11) + k) % 3)), new Color(1, 0.42f, 0.10f, 0.05f), 1.5f); } } break; }
                    case 7: { float an = m.t * 0.7f; var a = new Vector3(Mathf.Cos(an), 0, Mathf.Sin(an)); var b = new Vector3(-a.z, 0, a.x); Floor(p, a * m.r, b * m.r, T("seal"), C, 1.25f * pul); float s = 1.5f - 0.5f * u; Floor(p, b * m.r * s, a * m.r * s, T("ringThin"), C, 1.5f); Floor(p, a * m.r * u, b * m.r * u, T("circle"), D, 1.3f); break; }
                }
            }
        }
        /// <summary>場所が、屋根のように傾いているか（地面のしるしを、面にそわせる）。land = 歩ける所のへりまでの遠さ</summary>
        public bool slope; public System.Func<float, float, float> land;
        void Floor(Vector3 o, Vector3 r, Vector3 u, Vector4 t, Color32 c, float k, float up = 0.06f)
        {
            if (!slope) { glow.Quad(o, r, u, t, c, k); return; }
            int nx = Mathf.Clamp(Mathf.CeilToInt(r.magnitude * 2 / 1.1f), 2, 14), ny = Mathf.Clamp(Mathf.CeilToInt(u.magnitude * 2 / 1.1f), 2, 14); for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++)
                {
                    float x0 = (float)i / nx, x1 = (i + 1f) / nx, y0 = (float)j / ny, y1 = (j + 1f) / ny; Lay(o + r * (x0 * 2 - 1) + u * (y0 * 2 - 1), up, c, out var a, out var ca); Lay(o + r * (x0 * 2 - 1) + u * (y1 * 2 - 1), up, c, out var b, out var cb); Lay(o + r * (x1 * 2 - 1) + u * (y1 * 2 - 1), up, c, out var d, out var cd); Lay(o + r * (x1 * 2 - 1) + u * (y0 * 2 - 1), up, c, out var e, out var ce);
                    if (ca.r + ca.g + ca.b + ca.a + cb.r + cb.g + cb.b + cb.a + cd.r + cd.g + cd.b + cd.a + ce.r + ce.g + ce.b + ce.a == 0) continue; glow.Quad(a, b, d, e, new Vector4(Mathf.Lerp(t.x, t.z, x0), Mathf.Lerp(t.y, t.w, y0), Mathf.Lerp(t.x, t.z, x1), Mathf.Lerp(t.y, t.w, y1)), ca, cb, cd, ce, k);
                }
        }
        void Lay(Vector3 q, float up, Color32 c, out Vector3 p, out Color32 k) { p = new Vector3(q.x, ground(q) + up, q.z); float a = Mathf.Clamp01(land(q.x, q.z) * 3 + 1); k = a >= 1 ? c : new Color32((byte)(c.r * a), (byte)(c.g * a), (byte)(c.b * a), (byte)(c.a * a)); }
        void Strip(Vector3 p, Vector3 f, Vector3 r, float len, float w, Color32 c, float k, string t) { Floor(p + f * (len * 0.5f), f * (len * 0.5f), r * w, T(t), c, k); }
        void Fan(Vector3 p, float yaw, float half, float r, Color32 c, float k) { var t = T("fan"); int n = 10; Vector3 b = default; for (int i = 0; i <= n; i++) { float v = (float)i / n, a = yaw + (v * 2 - 1) * half; var q = p + new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)) * r; if (slope) q.y = ground(q) + 0.06f; if (i > 0) glow.Quad(p, b, q, p, new Vector4(Mathf.Lerp(t.x, t.z, (i - 1f) / n), t.y, Mathf.Lerp(t.x, t.z, v), t.w), c, c, c, c, k); b = q; } }
        void Shots(World w)
        {
            foreach (var s in w.shots)
            {
                if (!s.on) continue; var p = Hero.U(s.p); var v = Hero.U(s.v); var d = v.normalized; var side = Vector3.Cross(d, p - eye).normalized; if (s.k == 0) { Color32 C = s.mine ? new Color(1, 0.8f, 0.4f, 0) : new Color(0.95f, 0.25f, 0.35f, 0), Z = new Color(0, 0, 0, 0); glow.Quad(p - d * 1.9f - side * 0.03f, p - d * 1.9f + side * 0.03f, p + side * 0.06f, p - side * 0.06f, T("trail"), Z, Z, C, C, 1.8f); paper.Quad(p, d * 0.42f, side * 0.045f, T("arrow"), Color.white, 1.1f); glow.Quad(p + d * 0.4f, R * 0.13f, U * 0.13f, T("star"), C, 2); }
                else if (s.k == 1) { var c = s.mine ? new Color(1, 0.85f, 0.45f) : new Color(0.45f, 0.62f, 1f); int a = (int)(time * 12) + s.id; glow.Quad(p + Vector3.up * 0.12f, R * 0.45f, U * 0.6f, T("flame" + a % 3), new Color(c.r, c.g, c.b, 0.05f), 1.5f); glow.Quad(p, R * 0.7f, U * 0.7f, T("glow"), new Color(c.r * 0.6f, c.g * 0.6f, c.b * 0.6f, 0), 1.2f); if (Random.value < 0.4f) Puff(p, -v * 0.1f, 0.35f, 0.1f, 0.4f, c, 1.2f, "flame" + Random.Range(0, 3)); }
                else { float an = s.t * 19; var r = side * Mathf.Cos(an) + Vector3.up * Mathf.Sin(an); var f = Vector3.Cross(r, d); paper.Quad(p, r * 0.12f, d * 0.18f + f * 0.02f, s.mine ? CardTile(s.id) : T("back"), Color.white, 1.3f); Color32 C = s.mine ? new Color(1, 0.75f, 0.3f, 0) : new Color(0.7f, 0.3f, 1, 0), Z = new Color(0, 0, 0, 0); glow.Quad(p - d * 1.4f - side * 0.02f, p - d * 1.4f + side * 0.02f, p + side * 0.12f, p - side * 0.12f, T("trail"), Z, Z, C, C, 1.8f); glow.Quad(p, R * 0.4f, U * 0.4f, T("glow"), C, 0.7f); }
            }
        }
        /// <summary>月ごとの札（松・梅・桜・藤・菖蒲・牡丹・萩・芒・菊・紅葉・柳・桐）。絵のならびは、松・藤・梅・菖蒲・桜・牡丹・萩・紅葉・芒・柳・菊・桐の順</summary>
        static readonly int[] MONTH = { 0, 8, 16, 4, 12, 20, 24, 32, 40, 28, 36, 44 };
        /// <summary>火の玉の炎と、提灯のあかり</summary>
        void Fires(World w)
        {
            for (int i = 0; i < fires.Count; i++)
            {
                var q = fires[i]; var p = new Vector3(q.x, q.y, q.z); float far = Vector3.Dot(p - eye, F); if (far < 0.3f || far > 60 || w.cam.Cut(new V3(p.x, p.y, p.z))) continue; float s = q.w * (0.62f + 0.06f * Mathf.Sin(time * 11 + i * 2.1f)); int fr = (int)(time * 10 + i * 1.7f);
                for (int j = 0; j < 3; j++) { float a = i * 1.3f + j * 2.1f; glow.Quad(p + R * (Mathf.Sin(a) * 0.17f * s) + U * (s * (0.44f - 0.10f * j)), R * (s * (0.52f - 0.09f * j)), U * (s * (0.92f - 0.2f * j)), T("flame" + (fr + j) % 3), j == 2 ? new Color(1, 0.86f, 0.5f, 0.05f) : new Color(1, 0.46f, 0.13f, 0.05f), 1.15f + 0.25f * j); }
                glow.Quad(p + U * (0.25f * s), R * (2.1f * s), U * (2.1f * s), T("glow"), new Color(1, 0.46f, 0.14f, 0), 0.62f + 0.06f * Mathf.Sin(time * 17 + i)); if (far < 26 && Random.value < 0.09f) Add(new Part { p = p + Random.insideUnitSphere * 0.22f * s, v = new Vector3(Rn(-0.3f, 0.3f), Rn(0.9f, 1.9f), Rn(-0.3f, 0.3f)), s0 = Rn(0.02f, 0.045f), s1 = 0.012f, life = Rn(1, 2.4f), c = new Color(1, 0.5f, 0.16f), k = 2.4f, tile = T("glow"), drag = 0.2f, sway = 1.5f, grav = -0.3f, wide = 1 });
            }
            foreach (var o in w.crowd.f)
            {
                if (!o.on || o.kind != 5 && o.kind != 6) continue; var p = Hero.U(o.p); float up = o.kind == 5 ? 1.05f : 1.15f, gone = o.dying || o.st == Foe.St.Rise ? 0.4f : 1, z = o.scale; p.y += up * z; if (Vector3.Dot(p - eye, F) < 0.4f) continue; float hot = o.st == Foe.St.Wind ? 1.35f + 0.35f * Mathf.Sin(time * 26) : 1;
                if (o.kind == 5) { int fr = (int)(time * 11 + o.seed % 7) % 3; float s = (0.62f + 0.05f * Mathf.Sin(time * 13 + o.seed)) * z * hot; glow.Quad(p + U * (s * 0.42f), R * (s * 0.62f), U * (s * 1.05f), T("flame" + fr), new Color(0.42f, 0.62f, 1f, 0.05f), 1.15f * gone); glow.Quad(p + U * (s * 0.16f), R * (s * 0.34f), U * (s * 0.62f), T("flame" + (fr + 1) % 3), new Color(1, 0.86f, 0.66f, 0.05f), 1.5f * gone); glow.Quad(p, R * (1.25f * s), U * (1.25f * s), T("glow"), new Color(0.36f, 0.5f, 1f, 0), 0.75f * gone); }
                else { float s = (0.95f + 0.07f * Mathf.Sin(time * 9 + o.seed)) * z * hot; glow.Quad(p, R * s, U * s, T("glow"), new Color(1, 0.55f, 0.18f, 0), 0.72f * gone); }
            }
        }
        void Items(World w) { foreach (var i in w.items) { if (!i.on || i.life > 0 && i.t > i.life - 1.5f && Mathf.Repeat(i.t, 0.2f) < 0.08f) continue; var p = Hero.U(i.p) + Vector3.up * (0.12f * Mathf.Sin(time * 2.4f + i.id)); float a = time * 2.2f; var r = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); if (i.k == 2) { glow.Quad(p + Vector3.up * 0.1f, R * 0.22f, U * 0.32f, T("flame" + (int)(time * 10) % 3), new Color(1, 0.62f, 0.22f, 0.05f), 1.7f); glow.Quad(p, R * 0.75f, U * 0.75f, T("glow"), new Color(1, 0.6f, 0.2f, 0), 0.9f); } else { int id = i.k == 1 ? 32 : MONTH[Mathf.Clamp(i.id - 1, 0, 11)]; paper.Quad(p, r * 0.2f, Vector3.up * 0.3f, CardTile(id), Color.white, 1.35f); glow.Quad(p, R * 0.9f, U * 0.9f, T("glow"), new Color(1, 0.75f, 0.35f, 0), 0.75f); if (i.k == 3) { glow.Quad(p, R * 0.8f, U * 0.8f, T("star"), new Color(1, 0.85f, 0.5f, 0), 0.8f + 0.4f * Mathf.Sin(time * 3)); glow.Quad(p + Vector3.up * 2.2f, r * 0.16f, Vector3.up * 3, T("beam"), new Color(1, 0.75f, 0.35f, 0), 0.8f); } } } }

        /// <summary>空気：花びら、火の粉、ほたる、霧。場所ごとに air で決める（例 "petal:6,mist:2"）</summary>
        void Air(World w, float dt)
        {
            if (air.Length == 0) return; airT += dt; if (airT < 0.1f) return; float n = airT; airT = 0; foreach (var q in air.Split(',')) { var a = q.Split(':'); float per = (a.Length > 1 ? float.Parse(a[1], System.Globalization.CultureInfo.InvariantCulture) : 2) * n; int c = (int)per + (Random.value < per - (int)per ? 1 : 0); for (int i = 0; i < c; i++) { var at = eye + F * Rn(2, 13) + R * Rn(-8, 8); float g = ground(at); switch (a[0]) { case "petal": at.y = eye.y + Rn(1, 4); Add(new Part { p = at, v = new Vector3(Rn(-0.8f, 0.2f), -0.5f, Rn(-0.4f, 0.4f)), s0 = Rn(0.045f, 0.075f), s1 = 0.06f, life = Rn(4, 7), c = Color.white, k = 0.95f, tile = T("petal" + Random.Range(0, 3)), mode = 3, drag = 0.4f, grav = 0.35f, spin = Rn(-3, 3), rot = Rn(0, 6), ax = Random.onUnitSphere, sway = 1.1f, over = 1, wide = 1 }); break; case "ember": at.y = g + Rn(0, 1.5f); Add(new Part { p = at, v = new Vector3(Rn(-0.3f, 0.3f), Rn(0.5f, 1.6f), Rn(-0.3f, 0.3f)), s0 = Rn(0.03f, 0.07f), s1 = 0.02f, life = Rn(2, 4), c = new Color(1, 0.42f, 0.12f), k = 2.4f, tile = T("glow"), drag = 0.1f, sway = 1.6f, grav = -0.2f, wide = 1 }); break; case "fire": at.y = g + Rn(0.5f, 2.4f); Add(new Part { p = at, v = Random.insideUnitSphere * 0.25f, s0 = 0.05f, s1 = 0.11f, life = Rn(2, 4), c = new Color(0.72f, 1, 0.45f), k = 1.8f, tile = T("glow"), sway = 0.8f, wide = 1 }); break; case "mist": at.y = g; Add(new Part { p = at, v = new Vector3(Rn(-0.32f, 0.32f), 0, Rn(-0.2f, 0.2f)), s0 = Rn(4, 6), s1 = Rn(6.5f, 10), life = Rn(6, 10), c = stage.Fog * stage.MistK, k = 1, tile = T("smoke" + Random.Range(0, 3)), over = 0.18f, mode = 4, wide = Rn(0.20f, 0.34f) }); break; case "ash": at.y = eye.y + Rn(-1, 3); Add(new Part { p = at, v = new Vector3(Rn(-0.4f, 0.4f), -0.25f, Rn(-0.4f, 0.4f)), s0 = Rn(0.015f, 0.04f), s1 = 0.02f, life = Rn(3, 6), c = new Color(0.5f, 0.48f, 0.55f), k = 0.8f, tile = T("glow"), sway = 0.8f, over = 0.7f, wide = 1 }); break;
                case "wind": at.y = eye.y + Rn(-1.5f, 2.5f); { var v = new Vector3(Rn(-9, -6), Rn(-0.3f, 0.5f), Rn(-3.5f, -1.5f)); Add(new Part { p = at - v * 0.5f, v = v, s0 = Rn(0.02f, 0.035f), s1 = 0.012f, life = Rn(0.8f, 1.3f), c = new Color(0.55f, 0.65f, 1), k = 0.55f, tile = T("streak"), mode = 1, wide = 1 }); if (Random.value < 0.5f) Add(new Part { p = at - v * 0.4f, v = v * 0.7f, s0 = Rn(0.04f, 0.07f), s1 = 0.05f, life = Rn(1.6f, 2.6f), c = Color.white, k = 0.8f, tile = T("petal" + Random.Range(0, 3)), mode = 3, drag = 0.1f, grav = 0.3f, spin = Rn(-7, 7), rot = Rn(0, 6), ax = Random.onUnitSphere, sway = 1.6f, over = 1, wide = 1 }); } break;
                case "ink": at.y = g + Rn(0, 0.6f); Add(new Part { p = at, v = new Vector3(Rn(-0.1f, 0.1f), Rn(0.25f, 0.9f), Rn(-0.1f, 0.1f)), s0 = Rn(0.05f, 0.13f), s1 = Rn(0.02f, 0.05f), life = Rn(2.5f, 5), c = new Color(0.03f, 0.02f, 0.07f), k = 1, tile = T("ink" + Random.Range(0, 3)), over = 0.85f, sway = 0.5f, rot = Rn(0, 6), spin = Rn(-0.5f, 0.5f), wide = 1 }); break;
                case "mote": at.y = eye.y + Rn(-1.6f, 1.8f); Add(new Part { p = at, v = Random.insideUnitSphere * 0.12f, s0 = Rn(0.02f, 0.05f), s1 = 0.02f, life = Rn(3, 6), c = new Color(1, 0.86f, 0.6f), k = 1.1f, tile = T("glow"), sway = 0.5f, wide = 1 }); break; } } }
        }
        /// <summary>行き先のしるし：地面の輪と、立ちのぼる灯</summary>
        void Way(World w)
        {
            if (w.dir.wayK != 1 || w.cam.cine) return; var p = Hero.U(w.dir.way); p.y = ground(p) + 0.05f; float u = time * 0.5f % 1, a = Mathf.Clamp01((Vector3.Distance(p, eye) - 2) * 0.3f); var X = Vector3.right; var Z = Vector3.forward; var G = new Color(1, 0.74f, 0.36f, 0);
            glow.Quad(p, X * 0.85f, Z * 0.85f, T("ring2"), G * (0.75f * a), 1.3f); glow.Quad(p, X * (0.5f + 1.1f * u), Z * (0.5f + 1.1f * u), T("ring"), G * ((1 - u) * 0.8f * a), 1.4f); glow.Quad(p + Vector3.up * 1.3f, R * 0.75f, Vector3.up * 1.7f, T("glow"), G * (0.20f * a), 1.2f);
            for (int i = 0; i < 4; i++) { float t = (time * 0.32f + i * 0.25f) % 1, b = i * 1.7f + time * 0.8f; glow.Quad(p + new Vector3(Mathf.Sin(b) * 0.42f, 0.1f + t * 2.3f, Mathf.Cos(b) * 0.42f), R * 0.10f, U * 0.10f, T("glow"), G * (Mathf.Sin(t * Mathf.PI) * a), 2); }
        }
        /// <summary>追ってくる闇：けむりの壁と、のびる手</summary>
        void Dark(World w)
        {
            if (!w.darkOn) return; float z = w.dark, x0 = w.hero.p.x; float to = Vector3.Dot(Hero.U(w.hero.p) + Vector3.up - eye, F) - 0.5f, tan = Mathf.Tan(fov * 0.5f * Mathf.Deg2Rad), wide = tan * aspect;
            // カメラと千鶴のあいだに入ったけむりは、画面のまん中では消えて、へりにだけのこる（まっ暗で見えなくなるのをふせぐ）
            float Keep(Vector3 p, float r) { var d = p - eye; float f = Vector3.Dot(d, F); if (f > to + 1.2f) return 1; if (f < 0.35f) return 0; float lx = Mathf.Max(0, Mathf.Abs(Vector3.Dot(d, R)) - r * 0.45f) / (f * wide), ly = Mathf.Max(0, Mathf.Abs(Vector3.Dot(d, U)) - r * 0.45f) / (f * tan), k = Mathf.Clamp01((Mathf.Max(lx, ly * 0.9f) - 0.34f) / 0.46f), b = Mathf.Clamp01(f - to); return Mathf.Max(k * k * (3 - 2 * k), b * b) * Mathf.Clamp01((f - 0.35f) * 1.4f); }
            for (int l = 0; l < 4; l++) for (int i = -4; i <= 4; i++) { float s = 3.4f + l * 0.5f, a = time * (0.5f + 0.2f * l) + i * 1.7f + l; var p = new Vector3(x0 + i * 1.5f + Mathf.Sin(a) * 0.4f, 1.6f + Mathf.Cos(a * 0.8f) * 0.7f, z - l * 1.1f + Mathf.Sin(a * 1.3f) * 0.5f); float al = 0.96f * Keep(p, s * 0.6f); if (al > 0.01f) glow.Quad(p, R * s * 0.6f, U * s * 0.6f, T("smoke" + (i + l + 8) % 3), new Color(0.016f * al, 0.01f * al, 0.035f * al, al), 1); }
            for (int i = 0; i < 9; i++) { float a = time * 1.6f + i * 2.3f, x = Mathf.Sin(a) * 0.5f + 0.5f; var p = new Vector3(x0 + (i - 4) * 0.8f, 0.5f + (i * 37 % 10) * 0.24f, z + 0.3f + x * 1.3f); float al = 0.97f * Mathf.Max(0.25f, Keep(p, 0.5f)); if (Vector3.Dot(p - eye, F) < 0.6f) continue; var d = (Hero.U(w.hero.p) + Vector3.up - p).normalized; var sd = Vector3.Cross(d, p - eye).normalized; glow.Quad(p, d * 0.75f, sd * 0.32f, T("hand"), new Color(0.03f * al, 0.015f * al, 0.06f * al, al), 1); }
        }
    }
}
