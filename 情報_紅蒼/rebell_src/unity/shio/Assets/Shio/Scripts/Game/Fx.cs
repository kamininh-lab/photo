using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Rendering;

namespace Shio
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

    /// <summary>斬撃の弧、刃の筋、火花、花びら、波、しぶき</summary>
    public sealed partial class Fx
    {
        struct Part { public Vector3 p, v, ax; public float s0, s1, rot, spin, t, life, drag, grav, k, over, wide, sway, fy; public Color c; public Vector4 tile; public int mode; }      // mode 0 正面 1 速さの向きにのびる 2 地面に寝る 3 花びら
        /// <summary>斬撃の弧。面の向き q の上を、角 a0 から a1 へ走る三日月の光</summary>
        struct Arc { public Vector3 o; public Quaternion q; public float a0, a1, r, w, t, dur, life, k; public Color c, c2; public bool follow; }
        struct Edge { public Vector3 a, b; public float t; public bool cut; }
        readonly Batch glow, petal; readonly Js tile; readonly Dictionary<string, Vector4> memo = new Dictionary<string, Vector4>(); readonly List<Part> part = new List<Part>(1200); readonly List<Arc> arcs = new List<Arc>(); readonly List<Edge>[] trail = new List<Edge>[8]; struct Later { public float t; public string s; public int i, who; public float yaw; } readonly List<Later> later = new List<Later>(); Vector3 R, U, F, eye; float time, airT, poolT; readonly RoomView room; public Doll doll, twin;
        static readonly Color KAGE = new Color(0.66f, 0.34f, 1.0f), MOONC = new Color(0.46f, 0.84f, 1.0f), WHITE = new Color(0.90f, 0.98f, 1.0f), VIOLET = new Color(0.62f, 0.36f, 1.0f), DEEP = new Color(0.16f, 0.38f, 1.0f), PINK = new Color(1.0f, 0.55f, 0.90f), ROSE = new Color(1.0f, 0.24f, 0.62f), SPRAY = new Color(0.50f, 0.78f, 1.0f), DARK = new Color(0.05f, 0.03f, 0.12f), GOLD = new Color(1.0f, 0.80f, 0.46f), LILAC = new Color(0.86f, 0.74f, 1.0f);

        public Fx(Shader s, Pack p, Texture2D fxTex, Texture2D petalTex, RoomView room)
        {
            for (int i = 0; i < 8; i++) trail[i] = new List<Edge>(); this.room = room; tile = p.head["fx"]; Material M(Texture2D t, bool solid) { var m = new Material(s) { hideFlags = HideFlags.HideAndDontSave, renderQueue = solid ? 2450 : 3000 }; m.SetTexture("_Tex", t); m.SetFloat("_Solid", solid ? 1 : 0); m.SetFloat("_Src", 1); m.SetFloat("_Dst", solid ? 0 : 10); m.SetFloat("_Zw", solid ? 1 : 0); m.SetFloat("_Bias", solid ? 0 : -1.5f); return m; } glow = new Batch(5000, M(fxTex, false)); petal = new Batch(900, M(petalTex, true));
        }
        Vector4 T(string n) { if (memo.TryGetValue(n, out var v)) return v; var a = tile[n]; v = a.Count < 4 ? new Vector4(0, 0, 0.01f, 0.01f) : new Vector4(a[0].Num, a[1].Num, a[2].Num, a[3].Num); memo[n] = v; return v; }
        static float Rn(float a, float b) { return Random.Range(a, b); }
        static Vector3 Dir(float y) { return new Vector3(Mathf.Sin(y), 0, Mathf.Cos(y)); }
        void Add(Part p) { if (part.Count < 1200) part.Add(p); }
        public void Clear() { part.Clear(); arcs.Clear(); later.Clear(); foreach (var q in trail) q.Clear(); Hajime(); KatachiReset(); }
        void Puff(Vector3 p, Vector3 v, float s0, float s1, float life, Color c, float k, string t = "glow", float over = 0, float drag = 2) { Add(new Part { p = p, v = v, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), over = over, drag = drag, rot = Rn(0, 6.28f), spin = Rn(-1, 1), wide = 1 }); }
        void Spark(Vector3 p, Vector3 v, float s, float life, Color c, float k, float grav = 6) { Add(new Part { p = p, v = v, s0 = s, s1 = s * 0.2f, life = life, c = c, k = k, tile = T("streak"), mode = 1, drag = 3.2f, grav = grav, wide = 1 }); }
        void Ground(Vector3 p, float s0, float s1, float life, Color c, float k, string t, float over = 0) { Add(new Part { p = p + Vector3.up * 0.06f, s0 = s0, s1 = s1, life = life, c = c, k = k, tile = T(t), mode = 2, over = over, rot = Rn(0, 6.28f), wide = 1 }); }
        /// <summary>その真下の床（無ければ、ずっと下）</summary>
        float Under(Vector3 p) { float g = room.Under(p); return g < -90 ? -1e6f : g + 0.06f; }
        void Petals(Vector3 p, int n, float power, float up, Color c, float size = 0.07f, float k = 1.1f) { float fy = Under(p); for (int i = 0; i < n; i++) { int q = Random.Range(0, 3); Add(new Part { p = p + Random.insideUnitSphere * 0.25f, v = Random.insideUnitSphere * power + Vector3.up * up, s0 = size * Rn(0.7f, 1.3f), s1 = size, life = Rn(1.2f, 2.6f), c = c, k = k, tile = new Vector4(q * 0.25f, 0, (q + 1) * 0.25f, 1), mode = 3, drag = 2.2f, grav = 1.4f, spin = Rn(-5, 5), rot = Rn(0, 6), ax = Random.onUnitSphere, sway = 1.2f, over = 1, wide = 1, fy = fy }); } }
        /// <summary>水のある所では、しぶき。かわいた石の上では、月の粉が少しだけ立つ</summary>
        void Splash(Vector3 p, float r, int n, float up) { if (!room.Wet(p)) { n = Mathf.Min(8, n / 3); for (int i = 0; i < n; i++) { float a = Rn(0, 6.28f); var d = new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)); Puff(p + d * r * Rn(0.2f, 0.7f) + Vector3.up * 0.06f, d * Rn(0.5f, 1.8f) + Vector3.up * Rn(0.1f, 0.35f) * up, 0.07f, 0.02f, Rn(0.3f, 0.7f), MOONC, 1.3f, "glow", 0, 2.2f); } return; } for (int i = 0; i < n; i++) { float a = Rn(0, 6.28f); var d = new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)); Spark(p + d * r * Rn(0.3f, 0.8f) + Vector3.up * 0.05f, d * Rn(0.8f, 2.6f) + Vector3.up * Rn(0.5f, 1) * up, 0.10f, Rn(0.25f, 0.5f), SPRAY, 1.3f, 11); } }

        // ---- 技ごとの弧 ----
        void Cut(Vector3 o, float yaw, float pitch, float roll, float a0, float a1, float r, float w, Color c, Color c2, float k = 1.9f, float dur = 0.07f, float life = 0.17f, bool follow = false) { arcs.Add(new Arc { o = o, q = Open(o, Quaternion.Euler(0, yaw * Mathf.Rad2Deg, 0) * Quaternion.Euler(pitch, 0, 0) * Quaternion.Euler(0, 0, roll)), a0 = a0 * Mathf.Deg2Rad, a1 = a1 * Mathf.Deg2Rad, r = r, w = w * 1.35f, c = c, c2 = c2, k = k, dur = dur, life = life, follow = follow }); }
        /// <summary>弧の面がカメラから見て真横（線）にならないよう、足りない分だけ、こちらへ起こす</summary>
        Quaternion Open(Vector3 o, Quaternion q)
        {
            const float MIN = 0.50f; var n = q * Vector3.up; var v = (eye - o).normalized; float d = Vector3.Dot(n, v); if (Mathf.Abs(d) >= MIN) return q; var to = d >= 0 ? v : -v; float now = Mathf.Acos(Mathf.Clamp(Mathf.Abs(d), 0, 1)), want = Mathf.Acos(MIN); return Quaternion.Slerp(Quaternion.identity, Quaternion.FromToRotation(n, to), (now - want) / Mathf.Max(now, 1e-3f)) * q;
        }
        void Strike(string s, int i, World w, Rui h)
        {
            var o = Hero.U(h.p) + Vector3.up * 1.05f; float y = h.yaw; bool m = w.moon > 0, kg = h.who == 1; var a = kg ? KAGE : m ? PINK : MOONC; var b = m || kg ? VIOLET : DEEP; var WHITE = kg ? LILAC : Fx.WHITE; switch (s)
            {
                case "n1": Cut(o, y, 6, 34, 110, -105, 2.15f, 0.62f, WHITE, a); break;
                case "n2": Cut(o, y, 4, -8, -115, 110, 2.2f, 0.60f, WHITE, a); break;
                case "n3": if (i == 0) Cut(o, y, 4, 38, 105, -80, 2.3f, 0.60f, WHITE, a); else Cut(o, y, 4, -38, -105, 80, 2.3f, 0.60f, WHITE, VIOLET); break;
                case "n4": if (i < 3) Cut(o + Vector3.up * 0.15f * i, y + i * 2.1f, 0, i % 2 == 0 ? 10 : -10, -170, 170, 2.35f + 0.1f * i, 0.55f, WHITE, i % 2 == 0 ? a : VIOLET, 1.7f, 0.10f, 0.16f); else { Cut(o, y, 0, 0, -178, 178, 3.0f, 0.95f, WHITE, a, 2.3f, 0.09f, 0.26f); Ground(new Vector3(o.x, h.p.y, o.z), 1, 7, 0.4f, a, 1.5f, "ring"); Splash(Hero.U(h.p), 2.2f, 26, 4.5f); room.Ripple(Hero.U(h.p), 1.5f); Petals(o, 14, 5, 1.5f, new Color(1, 0.82f, 1)); room.Flash(o, a * 1.4f, 7); } break;
                case "h1": Cut(o + Dir(y) * 0.35f, y, 0, i == 0 ? 82 : -82, i == 0 ? 95 : -95, i == 0 ? -100 : 100, 2.25f, 0.72f, WHITE, i == 0 ? a : VIOLET, 2.0f, 0.09f, 0.22f); if (i == 0) Splash(Hero.U(h.p) + Dir(y) * 0.8f, 0.8f, 14, 5); break;
                case "h2": Cut(o + Dir(y) * 0.4f, y, 0, i % 2 == 0 ? 24 : -24, i % 2 == 0 ? 100 : -100, i % 2 == 0 ? -100 : 100, i == 3 ? 2.5f : 1.9f, i == 3 ? 0.8f : 0.5f, WHITE, i % 2 == 0 ? a : VIOLET, i == 3 ? 2.2f : 1.7f); for (int j = 0; j < 4; j++) Spark(o + Random.insideUnitSphere * 0.6f, -Dir(y) * Rn(3, 8), 0.22f, 0.25f, a, 2, 0); break;
                case "h3": Cut(o - Vector3.up * (i < 3 ? 0.35f : 0), y + i * 1.9f, 0, i < 3 ? 6 : 0, -175, 175, i < 3 ? 2.9f : 3.7f, i < 3 ? 0.62f : 1.15f, WHITE, i == 1 ? VIOLET : a, i < 3 ? 1.8f : 2.4f, 0.10f, i < 3 ? 0.18f : 0.32f); room.Ripple(Hero.U(h.p), 0.7f + (i == 3 ? 0.9f : 0)); if (i == 3) { Ground(Hero.U(h.p), 1.4f, 9, 0.5f, a, 1.8f, "ring"); Splash(Hero.U(h.p), 2.6f, 40, 6); Petals(o, 26, 7, 2, new Color(1, 0.82f, 1)); room.Flash(o, a * 1.8f, 9); } break;
                case "a1": Cut(o, y, 12, 40, 115, -115, 2.2f, 0.6f, WHITE, a); break;
                case "a2": Cut(o, y, 8, -36, -115, 115, 2.2f, 0.6f, WHITE, VIOLET); break;
                case "a3": Cut(o, y + i * 2, 0, i * 14 - 14, -175, 175, i == 2 ? 2.8f : 2.4f, i == 2 ? 0.9f : 0.55f, WHITE, i == 1 ? VIOLET : a, 1.9f, 0.09f, 0.2f); break;
                case "k1": case "k2": case "k3": case "aotsuki": Waza(s, i, w, h, o, y, a, b); break;
                case "y3": case "w1": case "w2": case "w3": case "wa": KatachiStrike(s, i, w, h, o, y, a, WHITE); break;
                case "otosu": { var g = Hero.U(h.p); Ground(g, 1, 8.6f, 0.42f, WHITE, 1.9f, "ring"); Ground(g, 0.6f, 6, 0.6f, a, 1.6f, "ring2"); Puff(g + Vector3.up * 0.7f, Vector3.zero, 1.5f, 4.6f, 0.22f, a, 1.9f, "burst"); for (int j = 0; j < 14; j++) Spark(g + Dir(j * 0.45f) * 0.5f, Dir(j * 0.45f) * Rn(4, 10) + Vector3.up * Rn(2, 7), 0.24f, Rn(0.3f, 0.6f), j % 3 == 0 ? VIOLET : a, 2.2f); Splash(g, 2.0f, 46, 7.5f); room.Ripple(g, 2.2f); Petals(g + Vector3.up, 26, 6, 3, new Color(1, 0.82f, 1)); room.Flash(g + Vector3.up, a * 2.4f, 9); break; }
            }
        }

        int hits;
        public void On(in Ev e, World w)
        {
            var p = Hero.U(e.p); var d = Hero.U(e.q); bool m = w.moon > 0; var a = m ? PINK : MOONC; switch (e.k)
            {
                case E.Swing: { int who = e.j; later.RemoveAll(q => q.who == who); if (who == 1 && w.twin.ph == Utsushi.Ph.Walk) break; var c = w.clips.Get(e.s); if (c != null) { var H = c.ev["hit"]; for (int i = 0; i < H.Count; i++) later.Add(new Later { t = Mathf.Max(0, H[i].Num - 0.045f), s = e.s, i = i, yaw = e.a, who = who }); } break; }
                case E.Slam: { int who = e.j; later.RemoveAll(q => q.who == who); Strike("otosu", 0, w, who == 1 ? w.twin.me : w.hero); break; }
                case E.Hit: { if (++hits > 10) break; bool big = e.i == 1; Puff(p, Vector3.zero, big ? 1.2f : 0.7f, big ? 2.2f : 1.15f, 0.10f, WHITE, 2.4f, "star"); Puff(p, Vector3.zero, 0.5f, big ? 1.9f : 1.0f, 0.16f, a, 1.4f, "glow"); for (int i = 0; i < (big ? 10 : 5); i++) Spark(p, d * Rn(2, 8) + Random.insideUnitSphere * (big ? 8 : 5), big ? 0.22f : 0.15f, Rn(0.14f, 0.36f), i % 3 == 0 ? VIOLET : a, 2.4f); { float sg = Random.value < 0.5f ? -1 : 1; var line = (R * sg + U * Rn(0.35f, 0.9f)).normalized; var at = p + (eye - p).normalized * 0.35f; for (int i = 0; i < 2; i++) Add(new Part { p = at, v = line * 0.6f, s0 = (big ? 1.9f : 1.25f) * (i == 0 ? 1 : 0.8f), s1 = big ? 1.5f : 1.0f, life = big ? 0.17f : 0.12f, c = i == 0 ? a : WHITE, k = 2.6f, tile = T("streak"), mode = 1, wide = i == 0 ? 0.85f : 0.4f }); } if (big) { Petals(p, 5, 3, 1.5f, new Color(1, 0.82f, 1), 0.06f); room.Flash(p, a, 4.5f, 0.18f); } break; }
                case E.Guard: Puff(p, Vector3.zero, 0.5f, 1.0f, 0.10f, VIOLET, 2.0f, "star"); Puff(p, Vector3.zero, 0.3f, 1.2f, 0.18f, VIOLET, 1.2f, "ring"); for (int i = 0; i < 4; i++) Spark(p, -d * Rn(1, 4) + Random.insideUnitSphere * 5, 0.13f, 0.22f, VIOLET, 2); break;
                case E.Break: Puff(p, Vector3.zero, 1.2f, 5, 0.3f, WHITE, 2.0f, "burst"); Puff(p, Vector3.zero, 0.6f, 4.4f, 0.4f, VIOLET, 1.6f, "ring"); for (int i = 0; i < 26; i++) Spark(p, Random.onUnitSphere * Rn(4, 13), 0.22f, Rn(0.3f, 0.7f), i % 2 == 0 ? VIOLET : WHITE, 2.3f); room.Flash(p, VIOLET * 2, 9); break;
                case E.Launch: Splash(p, 0.6f, 12, 6); room.Ripple(p, 0.8f); break;
                case E.Ferry: // ほどけた影が、光の花びらになって、海へ帰る
                    { bool big = e.i >= 2; Puff(p, Vector3.up * 0.4f, 0.6f, big ? 4.5f : 2.2f, 0.45f, MOONC, 1.5f, "glow"); Puff(p, Vector3.zero, 0.4f, big ? 3.6f : 1.8f, 0.30f, WHITE, 1.5f, "star"); Petals(p, big ? 70 : 22, big ? 5 : 2.8f, 1.8f, new Color(0.70f, 0.94f, 1.12f), 0.075f, 1.35f); Petals(p, big ? 24 : 8, big ? 5 : 2.8f, 1.8f, new Color(1, 0.80f, 1), 0.07f, 1.2f); for (int i = 0; i < (big ? 40 : 14); i++) Puff(p + Random.insideUnitSphere * (big ? 1.0f : 0.4f), Vector3.up * Rn(0.5f, 2.2f) + Random.insideUnitSphere * 0.7f, 0.10f, 0.02f, Rn(0.9f, 2.2f), i % 4 == 0 ? PINK : MOONC, 2.1f, "glow", 0, 0.5f); room.Flash(p, MOONC * (big ? 2.4f : 1.1f), big ? 11 : 5, 0.5f); break; }
                case E.Rise: Ground(p, 0.4f, 2.6f, 0.9f, DARK, 1, "ink" + Random.Range(0, 3), 0.8f); Ground(p, 0.3f, 2.4f, 0.8f, VIOLET, 1.1f, "ring"); room.Ripple(p, 1.0f); for (int i = 0; i < 6; i++) Puff(p + Random.insideUnitSphere * 0.4f, Vector3.up * Rn(0.8f, 2.2f), 0.4f, 1.2f, Rn(0.5f, 0.9f), DARK, 1, "smoke" + Random.Range(0, 3), 0.8f); Splash(p, 0.5f, 10, 3.5f); break;
                case E.Wind: Puff(p + Vector3.up * 0.35f + (eye - p).normalized * 0.6f, Vector3.zero, 0.2f, e.j >= 2 ? 2.4f : 1.5f, 0.28f, ROSE, 2.5f, "star"); Puff(p + Vector3.up * 0.35f + (eye - p).normalized * 0.6f, Vector3.zero, 0.7f, 0.2f, 0.28f, ROSE, 1.2f, "glow"); break;
                case E.Shot: Puff(p, Vector3.zero, 0.4f, 1.4f, 0.18f, ROSE, 2, "star"); break;
                case E.ShotEnd: for (int i = 0; i < 6; i++) Spark(p, Random.onUnitSphere * Rn(1, 5), 0.12f, 0.28f, VIOLET, 1.8f); room.Ripple(p, 0.6f); break;
                case E.Swat: Puff(p, Vector3.zero, 0.5f, 2.2f, 0.16f, WHITE, 2.4f, "star"); Puff(p, Vector3.zero, 0.3f, 1.8f, 0.22f, MOONC, 1.6f, "ring"); for (int i = 0; i < 10; i++) Spark(p, Random.onUnitSphere * Rn(4, 9), 0.16f, 0.26f, MOONC, 2.4f); break;
                case E.Ring: if (e.i == 1) break; Puff(p + Vector3.up * 0.3f, Vector3.zero, 1, 3.4f, 0.24f, ROSE, 1.7f, "burst"); Splash(p, 1.4f, 26, 5.5f); room.Ripple(p, 2.0f); break;
                case E.Jump: Splash(p, 0.4f, 9, 3.5f); room.Ripple(p, 0.8f); break;
                case E.Jump2: Puff(p, Vector3.zero, 0.4f, 1.9f, 0.30f, MOONC, 1.4f, "ring"); { var q = p; Add(new Part { p = q, s0 = 0.5f, s1 = 2.1f, life = 0.38f, c = MOONC, k = 1.6f, tile = T("ring2"), mode = 2, wide = 1 }); } Petals(p, 6, 1.5f, -0.5f, new Color(0.7f, 0.94f, 1.1f)); break;
                case E.Land: Splash(p, 0.45f, (int)Mathf.Clamp(e.a * 1.2f, 4, 16), 3); room.Ripple(p, Mathf.Clamp(e.a * 0.10f, 0.4f, 1.3f)); break;
                case E.Step: room.Ripple(p, e.a > 7 ? 0.5f : 0.34f); if (e.a > 4) Splash(p, 0.15f, e.a > 7 ? 5 : 3, 2); break;
                case E.Dodge: Splash(p, 0.4f, 12, 2.6f); room.Ripple(p, 0.9f); for (int i = 0; i < 6; i++) Spark(p + Vector3.up * Rn(0.4f, 1.4f), -Dir(e.a) * Rn(2, 6), 0.26f, 0.28f, i % 2 == 0 ? MOONC : VIOLET, 1.7f, 0); break;
                case E.Perfect: Ground(new Vector3(p.x, w.hero.p.y, p.z), 0.6f, 16, 0.7f, MOONC, 2.0f, "ring"); Puff(p, Vector3.zero, 0.8f, 4.4f, 0.26f, WHITE, 2.0f, "star"); Petals(p, 30, 5, 2, new Color(1, 0.80f, 1)); for (int i = 0; i < 22; i++) Puff(p + Random.insideUnitSphere * 2.6f, Vector3.up * Rn(0.1f, 0.5f), 0.12f, 0.03f, Rn(1, 2.2f), i % 3 == 0 ? PINK : MOONC, 2, "glow", 0, 0.4f); room.Ripple(Hero.U(w.hero.p), 2.4f); room.Flash(p, MOONC * 2.4f, 12, 0.5f); break;
                case E.Hurt: Puff(p, Vector3.zero, 0.8f, 2.2f, 0.16f, ROSE, 2.2f, "star"); for (int i = 0; i < 10; i++) Spark(p, d * Rn(2, 7) + Random.insideUnitSphere * 3, 0.16f, 0.35f, i % 2 == 0 ? ROSE : VIOLET, 2.1f); break;
                case E.Heal: { var q = Hero.U(w.hero.p); for (int i = 0; i < 5; i++) Puff(q + new Vector3(Rn(-0.3f, 0.3f), Rn(0.2f, 1.4f), Rn(-0.3f, 0.3f)), Vector3.up * Rn(0.5f, 1.2f), 0.10f, 0.03f, Rn(0.5f, 0.9f), MOONC, 1.8f, "glow", 0, 0.5f); break; }
                case E.Splash: Splash(p, 0.6f, (int)(18 * e.a), 5 * e.a); room.Ripple(p, 1.4f * e.a); break;
                case E.Wave: break;
                case E.Kick: Puff(p, Vector3.zero, 0.5f, 2.6f, 0.2f, WHITE, 2.2f, "star"); Cut(p + Vector3.up * 0.3f, (e.j == 1 ? w.twin.me : w.hero).yaw, 0, 86, 130, -170, 1.6f, 0.5f, WHITE, MOONC, 1.9f, 0.08f, 0.2f); Petals(p, 6, 3, 1, new Color(0.7f, 0.94f, 1.12f)); break;
                case E.Area: case E.Gate: case E.Seal: case E.Mirror: case E.Orb: case E.Solve: case E.Mote: case E.Full: case E.Blue: case E.BlueEnd: case E.Drown: case E.Lip: case E.Jet: case E.Bell: case E.Crumb: case E.Tide: case E.Rise2: case E.Kneel: case E.Melt: case E.Sheath: case E.Touch: case E.Dawn: case E.Say: Shikake(e, w, p, d); break;
                case E.Form: case E.Pull: case E.Loose: case E.Stick: case E.Throw: case E.Catch: case E.Mato: case E.Plate: case E.Hold: KatachiEv(e, w, p, d); break;
                case E.Clear: break;
            }
        }

        // ---- 毎コマ ----
        /// <summary>dt = 画面の時間、hd = ルイの時間、fd = 影の時間</summary>
        public void Draw(World w, Camera cam, float dt, float hd, float fd)
        {
            time += dt; hits = 0; var tr = cam.transform; eye = tr.position; R = tr.right; U = tr.up; F = tr.forward; var h = w.hero; float pd = Mathf.Lerp(dt, hd, 0.6f) * (w.moon > 0 ? 0.55f : 1); glow.Begin(); petal.Begin(); Shadows(w);
            for (int i = later.Count - 1; i >= 0; i--) { var l = later[i]; var q = l.who == 1 ? w.twin.me : h; if (q.clip != l.s) { later.RemoveAt(i); continue; } if (q.t >= l.t) { later.RemoveAt(i); Strike(l.s, l.i, w, q); } }
            for (int i = part.Count - 1; i >= 0; i--)
            {
                var p = part[i]; p.t += pd; if (p.t >= p.life) { part[i] = part[part.Count - 1]; part.RemoveAt(part.Count - 1); continue; } p.v *= Mathf.Exp(-p.drag * pd); p.v.y -= p.grav * pd; if (p.sway > 0) { p.v.x += Mathf.Sin(time * 2.1f + p.rot * 3) * p.sway * pd; p.v.z += Mathf.Cos(time * 1.7f + p.rot * 5) * p.sway * pd; if (p.v.y < -0.75f) p.v.y = -0.75f; if (p.p.y < p.fy && p.p.y > p.fy - 0.7f) { p.p.y = p.fy; p.v.y = 0; p.v *= 0.9f; p.spin = 0; } } p.p += p.v * pd; p.rot += p.spin * pd; part[i] = p; float u = p.t / p.life, s = p.mode == 3 ? p.s0 : Mathf.Lerp(p.s0, p.s1, 1 - (1 - u) * (1 - u)), al = p.over > 0 ? Mathf.Min(1, (1 - u) * 2.2f) * Mathf.Min(1, p.t * 14) : (1 - u) * (1 - u * 0.3f); var c = p.c;
                if (p.mode == 3) { float e = u > 0.82f ? (1 - u) / 0.18f : 1; var q = Quaternion.AngleAxis(p.rot * Mathf.Rad2Deg, p.ax); c.a = 1; petal.Quad(p.p, q * Vector3.right * s * e, q * Vector3.up * s * e, p.tile, c, p.k); continue; }
                Color32 C = new Color(Mathf.Clamp01(c.r * al), Mathf.Clamp01(c.g * al), Mathf.Clamp01(c.b * al), p.over * al); if (p.mode == 1) { float l = p.v.magnitude; var d = l > 0.01f ? p.v / l : U; var sd = Vector3.Cross(d, p.p - eye).normalized; glow.Quad(p.p, d * (s * (0.6f + l * 0.13f)), sd * (s * 0.16f * p.wide), p.tile, C, p.k); } else { float cs = Mathf.Cos(p.rot) * s * 0.5f, sn = Mathf.Sin(p.rot) * s * 0.5f; if (p.mode == 2) glow.Quad(p.p, new Vector3(cs, 0, sn), new Vector3(-sn, 0, cs), p.tile, C, p.k); else glow.Quad(p.p, R * cs + U * sn, U * cs - R * sn, p.tile, C, p.k); }
            }
            Arcs(hd); Trails(w, w.hero, doll, 0, hd); if (twin != null && w.twin.On) Trails(w, w.twin.me, twin, 4, fd); Shots(w); Waves(w); Temple(w, dt); Katachi(w, dt, hd, fd); Air(w, dt); glow.End(); petal.End();
        }
        /// <summary>床に寝る板。段の坂では、坂にそわせる</summary>
        void Lay(World w, Vector3 c, float r, Vector4 t, Color k, float b, float lift = 0.045f)
        {
            float H(float x, float z) { float g = w.room.Floor(new V3(c.x + x, c.y + 0.3f, c.z + z), 0.01f); return Mathf.Abs(g - c.y) < 0.75f * r + 0.05f ? g : c.y; } float up = lift, a0 = H(-r, -r), a1 = H(-r, r), a2 = H(r, r), a3 = H(r, -r); if (Mathf.Abs(a0 - a2) + Mathf.Abs(a1 - a3) > 0.02f) up += 0.10f; Color32 C = k; glow.Quad(new Vector3(c.x - r, a0 + up, c.z - r), new Vector3(c.x - r, a1 + up, c.z + r), new Vector3(c.x + r, a2 + up, c.z + r), new Vector3(c.x + r, a3 + up, c.z - r), t, C, C, C, C, b);
        }
        void Shadows(World w)
        {
            var t = T("shadow"); void S(V3 q, float r, float k) { float g = w.room.Floor(q); if (g < -90) return; float h = Mathf.Max(0, q.y - g); k *= Mathf.Clamp01(1 - h * 0.16f); r *= 1 + h * 0.10f; if (k > 0.02f) Lay(w, new Vector3(q.x, g, q.z), r, t, new Color(0.01f, 0.01f, 0.05f, 0.72f * k), 1); }
            S(w.hero.p, 0.46f, 1); if (w.twin.On) S(w.twin.me.p, 0.46f, w.twin.see); foreach (var o in w.f) if (o.on && !o.k.twin) S(o.p, o.k.r * 1.8f, o.st == Foe.St.Fade ? 1 - o.t / o.dur : o.st == Foe.St.Rise ? Mathf.Clamp01(o.t * 2) : 1);
            // 跳んでいる間、真下におりる所の輪
            var hp = w.hero.p; if (!w.hero.ground && w.hero.st != Rui.St.Dead && !w.free) { float g = w.room.Floor(hp), h = hp.y - g; if (g > -90 && h > 0.7f) { float k = Mathf.Clamp01((h - 0.7f) * 1.2f); Lay(w, new Vector3(hp.x, g, hp.z), 0.52f + 0.05f * Mathf.Sin(time * 9), T("ring"), new Color(0.40f * k, 0.80f * k, 1.0f * k, 0), 1.5f, 0.07f); } }
        }
        /// <summary>三日月の形をした光。先頭が太く、尾がほそい。芯は白、外へ行くほど色がつく</summary>
        void Arcs(float dt)
        {
            var g = T("glow"); float gx = (g.x + g.z) * 0.5f, gy = (g.y + g.w) * 0.5f, hy = (g.w - g.y) * 0.5f; for (int i = arcs.Count - 1; i >= 0; i--)
            {
                var a = arcs[i]; a.t += dt; arcs[i] = a; if (a.t > a.dur + a.life) { arcs.RemoveAt(i); continue; } float u = Mathf.Clamp01(a.t / a.dur), late = Mathf.Clamp01((a.t - a.dur * 0.6f) / (a.life + a.dur * 0.4f)); float head = Mathf.Lerp(0, 1, Mathf.Sqrt(u)), tail = late * late * 0.85f; if (head <= tail) continue; float fade = 1 - late * late; int n = Mathf.Max(10, (int)(Mathf.Abs(a.a1 - a.a0) * 9)); float grow = 1 + 0.10f * late;
                // 2 まい重ね：外がわの色と、内がわの白
                for (int z = 0; z < 2; z++) { float K = z == 0 ? a.k * 0.62f : a.k, wk = z == 0 ? a.w : a.w * 0.42f; var col = z == 0 ? a.c2 : a.c; Vector3 b0 = default, b1 = default, b2 = default; Color32 c0 = default; for (int j = 0; j <= n; j++) { float v = Mathf.Lerp(tail, head, (float)j / n), s = (float)j / n, an = Mathf.Lerp(a.a0, a.a1, v), thick = Mathf.Pow(Mathf.Max(0, Mathf.Sin(Mathf.PI * Mathf.Pow(s, 1.25f))), 0.75f) * wk * (1 - 0.55f * late), r = a.r * grow; var d = a.q * new Vector3(Mathf.Sin(an), 0, Mathf.Cos(an)); var q2 = a.o + d * (r + thick * 0.10f); var q1 = a.o + d * (r - thick * 0.10f); var q0 = a.o + d * (r - thick); float al = fade * Mathf.Clamp01(s * 1.8f + 0.1f); Color32 c = new Color(col.r * al, col.g * al, col.b * al, z == 0 ? 0 : 0.25f * al); if (j > 0) { glow.Quad(b0, b1, q1, q0, new Vector4(gx, g.y + hy * 0.06f, gx + 0.0005f, gy), c0, c0, c, c, K); glow.Quad(b1, b2, q2, q1, new Vector4(gx, gy, gx + 0.0005f, g.w - hy * 0.06f), c0, c0, c, c, K); } b0 = q0; b1 = q1; b2 = q2; c0 = c; } }
            }
        }
        /// <summary>刃の先が引く、光の筋</summary>
        void Trails(World w, Rui h, Doll doll, int off, float dt)
        {
            var c = h.Clip; bool L = false, Rr = false, kL = false, kR = false; if (c != null) { var S = c.ev["swing"]; for (int i = 0; i < S.Count; i++) if (h.t >= S[i][0].Num - 0.02f && h.t <= S[i][1].Num + 0.03f) { var s = S[i][2].Str; L |= s.IndexOf('L') >= 0; Rr |= s.IndexOf('R') >= 0; } S = c.ev["kick"]; for (int i = 0; i < S.Count; i++) if (h.t >= S[i][0].Num - 0.02f && h.t <= S[i][1].Num + 0.02f) { var s = S[i][2].Str; kL |= s.IndexOf('L') >= 0; kR |= s.IndexOf('R') >= 0; } } if (off > 0 && w.twin.see < 0.9f) L = Rr = kL = kR = false; bool fast = h.st == Rui.St.Fall || h.clip == "kakeru" || h.st == Rui.St.Dodge; float life = fast ? 0.20f : 0.15f; for (int s = 0; s < 4; s++)
            {
                var q = trail[off + s]; for (int i = q.Count - 1; i >= 0; i--) { var e = q[i]; e.t += dt; q[i] = e; if (e.t > 0.30f) q.RemoveAt(i); } bool foot = s > 1, on = foot ? (s == 2 ? kR : kL) : doll.Has(s) && (fast || (s == 0 ? Rr : L)); life = foot ? 0.24f : fast ? 0.20f : 0.15f; if (on && foot && dt > 1e-5f) q.Add(new Edge { a = doll.Foot(s - 2, 0), b = doll.Foot(s - 2, 1), t = 0 }); else if (on && dt > 1e-5f) q.Add(new Edge { a = doll.Tip(s, 0), b = fast ? Vector3.Lerp(doll.Tip(s, 0), doll.Tip(s, 1), 0.45f) : doll.Tip(s, 1), t = 0 }); else if (!on && q.Count > 0 && !q[q.Count - 1].cut) { var e = q[q.Count - 1]; e.cut = true; q[q.Count - 1] = e; }
                for (int i = 0; i + 1 < q.Count; i++) { if (q[i].cut) continue; var e0 = q[Mathf.Max(0, i - 1)]; if (e0.cut) e0 = q[i]; var e1 = q[i]; var e2 = q[i + 1]; var e3 = q[Mathf.Min(q.Count - 1, i + 2)]; if (e2.cut) e3 = e2; int n = Mathf.Clamp((int)((e2.a - e1.a).magnitude / 0.07f) + 1, 1, 9); Vector3 pa = e1.a, pb = e1.b; float A(float x) { float v = Mathf.Clamp01(1 - x / life); return v * v; } float k0 = A(e1.t); for (int j = 1; j <= n; j++) { float v = (float)j / n; var qa = Mathx.Spline(e0.a, e1.a, e2.a, e3.a, v); var qb = Mathx.Spline(e0.b, e1.b, e2.b, e3.b, v); float k1 = A(Mathf.Lerp(e1.t, e2.t, v)); var m = off > 0 ? KAGE : w.moon > 0 ? PINK : s == 0 || foot ? MOONC : VIOLET; Color32 a0 = new Color(k0 * 0.9f, k0, k0, 0), a1 = new Color(k1 * 0.9f, k1, k1, 0), z0 = new Color(m.r * k0 * 0.25f, m.g * k0 * 0.25f, m.b * k0 * 0.3f, 0), z1 = new Color(m.r * k1 * 0.25f, m.g * k1 * 0.25f, m.b * k1 * 0.3f, 0); var g = T("glow"); float gx = (g.x + g.z) * 0.5f, gy = (g.y + g.w) * 0.5f; glow.Quad(pb, pa, qa, qb, new Vector4(gx, gy, gx + 0.0005f, gy + 0.0005f), z0, a0, a1, z1, foot ? 1.5f : fast ? 0.7f : 1.0f); pa = qa; pb = qb; k0 = k1; } }
            }
        }
        void Shots(World w) { foreach (var s in w.shots) { if (!s.on) continue; var p = Hero.U(s.p); if (s.k == 1 && !s.mine) { var v = Hero.U(s.v).normalized; var e = Vector3.Cross(v, p - eye).normalized; glow.Quad(p - v * 0.55f, v * 1.0f, e * 0.26f, T("streak"), KAGE, 1.9f); glow.Quad(p - v * 0.40f, v * 0.75f, e * 0.10f, T("streak"), LILAC, 2.3f); Glow(p, 0.42f, KAGE * 0.8f, 1.5f); continue; } var c = s.mine ? MOONC : ROSE; float b = 1 + 0.12f * Mathf.Sin(time * 21 + s.id); Color32 C = c, W = Color.white; glow.Quad(p, R * 0.55f * b, U * 0.55f * b, T("glow"), C, 1.5f); glow.Quad(p, R * 0.21f, U * 0.21f, T("glow"), W, 2.2f); var d = Hero.U(s.v).normalized; var sd = Vector3.Cross(d, p - eye).normalized; glow.Quad(p - d * 0.6f, d * 0.8f, sd * 0.20f, T("streak"), C, 1.6f); float fl = w.room.Floor(s.p); if (fl > s.p.y - 6) glow.Quad(new Vector3(p.x, fl + 0.06f, p.z), new Vector3(0.7f, 0, 0), new Vector3(0, 0, 0.7f), T("glow"), new Color(c.r * 0.45f, c.g * 0.45f, c.b * 0.45f, 0), 1); } }
        /// <summary>床を広がる波。高さのある水の壁に見せて、跳ぶ合図にする</summary>
        void Waves(World w)
        {
            var g = T("glow"); float gx = (g.x + g.z) * 0.5f, gy = (g.y + g.w) * 0.5f; foreach (var q in w.waves) { if (!q.on) continue; float al = Mathf.Clamp01((Wave.MAX - q.r) / 1.6f) * Mathf.Clamp01(q.r / 0.9f), y = 0.55f; int n = 56; Vector3 a0 = default, a1 = default, a2 = default; var o = Hero.U(q.p); for (int i = 0; i <= n; i++) { float an = i * Mathf.PI * 2 / n; var d = Dir(an); float hh = y * (0.85f + 0.22f * Mathf.Sin(an * 9 + time * 14)); var b0 = o + d * (q.r - 0.55f) + Vector3.up * 0.05f; var b1 = o + d * q.r + Vector3.up * 0.05f; var b2 = o + d * (q.r + 0.10f) + Vector3.up * hh; if (i > 0) { Color32 z = new Color(0, 0, 0, 0), c = new Color(ROSE.r * al, ROSE.g * al * 1.6f, ROSE.b * al, 0.12f * al), v = new Color(VIOLET.r * al * 0.6f, VIOLET.g * al * 0.6f, VIOLET.b * al * 0.6f, 0); var t = new Vector4(gx, gy, gx + 0.0005f, gy + 0.0005f); glow.Quad(a0, a1, b1, b0, t, z, c, c, z, 1.4f); glow.Quad(a1, a2, b2, b1, t, c, v, v, c, 1.2f); } a0 = b0; a1 = b1; a2 = b2; } }
        }
        /// <summary>空気：ただよう光の粒と花びら、滝のしぶき</summary>
        void Air(World w, float dt)
        {
            if (Batch.mute) return; var c = Hero.U(w.hero.p); airT += dt * 9; while (airT > 1)
            {
                airT -= 1; float a = Rn(0, 6.28f), r = Mathf.Sqrt(Rn(0, 1)) * 17; var p = c + new Vector3(Mathf.Sin(a) * r, Rn(-2.2f, 3.8f), Mathf.Cos(a) * r); if (p.y < w.room.sea + 0.1f) p.y = w.room.sea + Rn(0.1f, 2); Add(new Part { p = p, v = new Vector3(Rn(-0.2f, 0.2f), Rn(0.05f, 0.3f), Rn(-0.2f, 0.2f)), s0 = 0.05f, s1 = Rn(0.07f, 0.12f), life = Rn(2, 4.5f), c = room.Dawn > 0.3f && Random.value < 0.6f ? GOLD : Random.value < 0.25f ? PINK : MOONC, k = 1.5f, tile = T("glow"), drag = 0.1f, wide = 1, over = 0.001f });
                if (Random.value < 0.22f) { p.y = c.y + Rn(3, 7); int q = Random.Range(0, 3); Add(new Part { p = p, v = Vector3.down * 0.5f, s0 = Rn(0.05f, 0.08f), life = Rn(5, 9), c = new Color(1, 0.80f, 1), k = 1.05f, tile = new Vector4(q * 0.25f, 0, (q + 1) * 0.25f, 1), mode = 3, drag = 1.6f, grav = 1.1f, spin = Rn(-3, 3), rot = Rn(0, 6), ax = Random.onUnitSphere, sway = 1.3f, over = 1, wide = 1, fy = Under(p) }); }
            }
            poolT += dt * 22; while (poolT > 1) { poolT -= 1; if (room.pools.Count == 0) break; var q = room.pools[Random.Range(0, room.pools.Count)]; var o = new Vector3(q.x, Mathf.Max(q.y, w.room.sea), q.z); if ((o - c).sqrMagnitude > 34 * 34) continue; var p = o + new Vector3(Rn(-q.w, q.w), 0.15f, Rn(-q.w, q.w)); var d = new Vector3(Rn(-1, 1), 0, Rn(-1, 1)); Puff(p, d * Rn(0.2f, 0.9f) + Vector3.up * Rn(0.3f, 0.9f), 0.9f, 2.6f, Rn(0.8f, 1.5f), new Color(0.16f, 0.28f, 0.42f), 0.9f, "smoke" + Random.Range(0, 3), 0.10f, 1); }
        }
    }
}
