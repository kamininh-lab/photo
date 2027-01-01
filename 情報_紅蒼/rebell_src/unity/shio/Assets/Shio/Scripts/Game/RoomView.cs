using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace Shio
{
    /// <summary>海から百メートル立つ、月の塔。形はここで式から組み立てる（ぶつかる所は Room と同じ数字）。塔は Toh.cs、動く物は Temple.cs</summary>
    public sealed partial class RoomView
    {
        readonly Material stone, sky, leaf, water, falls, tsuki, veil, far; readonly GameObject root; readonly GameObject[] group = new GameObject[6]; readonly List<GameObject>[] fine = new List<GameObject>[6]; Transform to; readonly Vector4[] rip = new Vector4[12]; int ripI; readonly Vector4[] lp = new Vector4[4], lc = new Vector4[4]; readonly float[] lt = new float[4], ld = new float[4]; float time, moon, phase, mirY, mirK = 1, lowY, lowT = 0.55f, dawn, oi; Transform dome, sea, bed; readonly Room room;
        /// <summary>滝の落ちる所（しぶきを立てる）。w = はば</summary>
        public readonly List<Vector4> pools = new List<Vector4>();
        /// <summary>月は、登るほど夜空をわたり、低く、大きくなる。頂に着いた時、正面に来る。x 方位、y 高さ、z 見かけの半径（ラジアン）</summary>
        static readonly Vector4[] TSUKI = { new Vector4(0, 28, 15.5f, 0.205f), new Vector4(16, 62, 17, 0.205f), new Vector4(36, 84, 18, 0.205f), new Vector4(56, 100, 17, 0.215f), new Vector4(76, 114, 14.5f, 0.235f), new Vector4(100, 148, 9.5f, 0.285f) }; float tsukiY; static readonly int MD = Shader.PropertyToID("_MoonD");
        static Vector4 MoonAt(float y) { int i = 0; while (i < TSUKI.Length - 2 && y > TSUKI[i + 1].x) i++; var a = TSUKI[i]; var b = TSUKI[i + 1]; var q = Vector4.Lerp(a, b, Mathf.Clamp01((y - a.x) / (b.x - a.x))); var d = Quaternion.Euler(-q.z, q.y, 0) * Vector3.forward; return new Vector4(d.x, d.y, d.z, q.w); }
        static readonly int RIP = Shader.PropertyToID("_Rip"), FX = Shader.PropertyToID("_MoonFx"), SET = Shader.PropertyToID("_NightSet"), LP = Shader.PropertyToID("_LampP"), LC = Shader.PropertyToID("_LampC"), PH = Shader.PropertyToID("_Phase"), MIR = Shader.PropertyToID("_MirP"), FOG = Shader.PropertyToID("_NightFog"), LOW = Shader.PropertyToID("_NightLow");
        static readonly Color STONE = new Color(0.205f, 0.235f, 0.530f, 0.6f), DARK = new Color(0.118f, 0.128f, 0.350f, 0.8f), PALE = new Color(0.30f, 0.36f, 0.68f, 0.35f), SHELL = new Color(0.27f, 0.32f, 0.62f, 0.15f);

        public RoomView(Room r, Shader s, Shader clear)
        {
            room = r; Material M(Shader q, int mode, int queue, int cull = 2) { var m = new Material(q) { hideFlags = HideFlags.HideAndDontSave, renderQueue = queue }; m.SetFloat("_Mode", mode); if (m.HasProperty("_Cull")) m.SetFloat("_Cull", cull); return m; }
            stone = M(s, 0, 2000); far = M(s, 6, 2480, 0); sky = M(s, 2, 2490, 0); leaf = M(s, 4, 2010, 0); water = M(clear, 1, 2900); falls = M(clear, 3, 2950); veil = M(clear, 4, 2960); tsuki = M(s, 5, 2470, 0); root = new GameObject("Room"); for (int i = 0; i < 6; i++) { group[i] = new GameObject(r.halls[i].id); group[i].transform.SetParent(root.transform, false); fine[i] = new List<GameObject>(); }
            Build(); to = root.transform; Sky(); Live(); Shader.SetGlobalVector("_NightSky", new Vector4(0.6f, 0.7f, 1, 1)); Shader.SetGlobalVector("_NearFade", new Vector4(1.6f, 1.2f, 0, 0)); Look.light = Vector3.Normalize(new Vector3(-0.42f, 0.78f, -0.62f));
        }
        Transform Put(string n, Mesh m, Material mat) { var g = new GameObject(n); g.transform.SetParent(to, false); g.AddComponent<MeshFilter>().sharedMesh = m; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off; return g.transform; }

        // ---- 形の部品。uv は m、bendNow = (模様の種類, 光, 種) ----
        static void K(MeshKit k, float kind, float glow, float seed, Color c) { k.bendNow = new Vector3(kind, glow, seed); k.color = c; }
        /// <summary>石の箱。面ごとに、模様の場所を m で持つ。under = 下の面も作る</summary>
        static void Box(MeshKit k, Vector3 c, Vector3 h, float bevel = 0, bool under = false)
        {
            for (int a = 0; a < 3; a++) for (int s = -1; s <= 1; s += 2)
            {
                if (a == 1 && s < 0 && !under) continue; Vector3 n = Vector3.zero, u = Vector3.zero, v = Vector3.zero; n[a] = s; if (a == 1) { u.x = 1; v.z = 1; } else { v.y = 1; u[a == 0 ? 2 : 0] = 1; } float hu = Vector3.Dot(u, h), hv = Vector3.Dot(v, h), hn = h[a]; int b = k.Count; for (int j = 0; j < 4; j++) { float x = (j & 1) * 2 - 1, y = (j >> 1) * 2 - 1; var p = c + n * hn + u * (x * hu) + v * (y * hv); if (bevel > 0 && (a == 1 ? s > 0 : y > 0)) { p.x = Mathf.MoveTowards(p.x, c.x, bevel); p.z = Mathf.MoveTowards(p.z, c.z, bevel); } k.Point(p, new Vector2(x * hu, p.y)); }
                bool ok = Vector3.Dot(Vector3.Cross(k[b + 2] - k[b], k[b + 1] - k[b]), k.at.MultiplyVector(n)) > 0; if (ok) k.Quad(b, b + 2, b + 3, b + 1); else k.Quad(b, b + 1, b + 3, b + 2);
            }
        }
        /// <summary>回して作る形（柱など）。prof = (半径, 高さ) の並び（下から上へ＝外がわが見える。外から内へ＝上の面）</summary>
        static void Lathe(MeshKit k, Vector3 o, Vector2[] prof, int nu, float chip = 0, float seed = 0)
        {
            float R0 = prof[0].x; for (int j = 0; j < prof.Length - 1; j++) { Vector2 a = prof[j], b = prof[j + 1]; int q = k.Count; bool flat = Mathf.Abs(a.y - b.y) < 0.02f; for (int i = 0; i <= nu; i++) { float t = (float)i / nu * Mathf.PI * 2; for (int e = 0; e < 2; e++) { var w = e == 0 ? a : b; float y = w.y; if (chip > 0 && (j + e) >= prof.Length - 2) y -= chip * Mathf.Abs(Mathx.Noise(Mathf.Sin(t) * 1.3f + seed, Mathf.Cos(t) * 1.3f, seed * 3)) + chip * 0.5f * (1 + Mathf.Sin(t + seed * 7)); k.Point(o + new Vector3(Mathf.Sin(t) * w.x, y, Mathf.Cos(t) * w.x), flat ? new Vector2(Mathf.Sin(t) * w.x, Mathf.Cos(t) * w.x) : new Vector2(t * Mathf.Max(R0, 0.3f), y)); } } for (int i = 0; i < nu; i++) { int p = q + i * 2; k.Quad(p, p + 2, p + 3, p + 1); } }
        }
        static Vector2 P(float x, float y) { return new Vector2(x, y); }
        /// <summary>月の面をもつ、まるい板。kind 5 足場 6 鏡 7 泉。c = まん中、x・y = 板の二つの向き（長さ 1）。uv は半径で測る</summary>
        static void Men(MeshKit k, Vector3 c, Vector3 x, Vector3 y, float r, float kind, float glow, float seed, Color col, int n)
        {
            K(k, kind, glow, seed, col); int o = k.Count; k.Point(c, Vector2.zero); for (int i = 0; i <= n; i++) { float a = i * Mathf.PI * 2 / n; k.Point(c + (x * Mathf.Sin(a) + y * Mathf.Cos(a)) * r, new Vector2(Mathf.Sin(a), Mathf.Cos(a))); if (i > 0) k.Tri(o, o + i, o + i + 1); }
        }
        /// <summary>三日月の彫り（上に開く）。glow = 内がわのふちの光</summary>
        static void Crest(MeshKit k, Vector3 c, float r, float t, float glow, float seed, float turn = 0, int n = 18)
        {
            for (int side = 0; side < 4; side++) { K(k, 0, side == 2 ? glow : 0, side == 2 ? 0.2f : seed, side == 2 ? DARK : PALE); int o = k.Count; for (int i = 0; i <= n; i++) { float u = (float)i / n, a = Mathf.Lerp(-140, 140, u) * Mathf.Deg2Rad + turn, w = Mathf.Sin(u * Mathf.PI) * r * 0.42f + 0.004f; var d = new Vector3(Mathf.Sin(a), -Mathf.Cos(a), 0); var A = c + d * r; var B = c + d * (r - w); var z = Vector3.forward * (t * Mathf.Sqrt(Mathf.Max(0, Mathf.Sin(u * Mathf.PI))) + 0.003f); Vector3 p, q; switch (side) { case 0: p = A - z; q = B - z; break; case 1: p = B + z; q = A + z; break; case 2: p = B - z; q = B + z; break; default: p = A + z; q = A - z; break; } k.Point(p, new Vector2(u, 0)); k.Point(q, new Vector2(u, 1)); } for (int i = 0; i < n; i++) { int p = o + i * 2; k.Quad(p, p + 1, p + 3, p + 2); } }
        }
        /// <summary>八面の水晶</summary>
        static void Gem(MeshKit k, Vector3 c, float r, float h, float glow, int n = 6, float hue = 0.12f) { K(k, 0, glow, hue, new Color(0.35f, 0.62f, 1.0f, 0)); for (int s = -1; s <= 1; s += 2) for (int i = 0; i < n; i++) { float a = i * Mathf.PI * 2 / n, b = (i + 1) * Mathf.PI * 2 / n; int o = k.Count; k.Point(c + new Vector3(Mathf.Sin(a) * r, 0, Mathf.Cos(a) * r), Vector2.zero); k.Point(c + new Vector3(Mathf.Sin(b) * r, 0, Mathf.Cos(b) * r), Vector2.right); k.Point(c + Vector3.up * (h * s), Vector2.up); if (s > 0) k.Tri(o, o + 1, o + 2); else k.Tri(o, o + 2, o + 1); } }
        /// <summary>灯：細い柱の上の、光る石</summary>
        static void Lamp(MeshKit k, Vector3 o, float h, float s, float seed) { K(k, 1, 0, seed, STONE); Box(k, o + new Vector3(0, h * 0.5f, 0), new Vector3(0.13f, h * 0.5f, 0.13f) * s, 0.02f); K(k, 0, 0, seed, PALE); Box(k, o + new Vector3(0, h, 0), new Vector3(0.21f, 0.04f, 0.21f) * s, 0.02f, true); Gem(k, o + new Vector3(0, h + 0.24f * s, 0), 0.115f * s, 0.20f * s, 1.7f, 6, 0.10f + 0.3f * seed); }

        // ---- 花と葉 ----
        int leafI; void Card(MeshKit k, Vector3 p, Vector3 n, float s, bool fl, float br) { var q = Quaternion.LookRotation(n, Vector3.up) * Quaternion.Euler(0, 0, Mathx.Hash(leafI, 3, 3) * 360); k.color = new Color(br, br, br, 1); k.bendNow = new Vector3(1, fl ? 1 : 0, Mathx.Hash(leafI, 9, 4)); int o = k.Count; for (int j = 0; j < 4; j++) { var e = new Vector2((j & 1) * 2 - 1, (j >> 1) * 2 - 1); k.Point(p + q * new Vector3(e.x * s * (fl ? 1 : 0.62f), e.y * s, 0), e); } k.Quad(o, o + 2, o + 3, o + 1); leafI++; }
        void Bush(MeshKit k, Vector3 c, float r, int n) { for (int i = 0; i < n; i++) { float a = Mathx.Hash(leafI, 1, 7) * 6.283f, d = Mathf.Sqrt(Mathx.Hash(leafI, 2, 7)), h = Mathx.Hash(leafI, 4, 7); bool fl = i % 5 < 2; var o = new Vector3(Mathf.Sin(a) * d * r, (0.10f + 0.42f * (1 - d * d) * (0.5f + 0.5f * h)) * (0.5f + r), Mathf.Cos(a) * d * r); var nn = (o.normalized + Vector3.up * 0.6f + new Vector3(h - 0.5f, 0, Mathx.Hash(leafI, 5, 7) - 0.5f)).normalized; Card(k, c + o + (fl ? Vector3.up * 0.05f : Vector3.zero), nn, fl ? 0.075f + 0.045f * h : 0.11f + 0.07f * h, fl, 0.75f + 0.45f * h); } }
        /// <summary>たれさがる、花のつる。o = 上のはし、d = 外の向き、L = 長さ</summary>
        void Vine(MeshKit k, Vector3 o, Vector3 d, float L, float w = 0.45f) { int n = (int)(L * 15) + 6; for (int m = 0; m < n; m++) { float h = Mathx.Hash(leafI, 2, 71), v = h * L, s = w * (1 - 0.7f * h); var p = o + d * (0.10f + 0.16f * Mathf.Sin(h * 5)) + Vector3.down * v + new Vector3(Mathx.Hash(leafI, 3, 71) - 0.5f, 0, Mathx.Hash(leafI, 4, 71) - 0.5f) * s; Card(k, p, (d + Vector3.up * (0.3f + 0.4f * h)).normalized, 0.14f, m % 5 < 2, 0.8f + 0.3f * h); } }

        void Sky() { var k = new MeshKit(); k.Patch(32, 16, (u, v) => { float a = u * Mathf.PI * 2, b = (v - 0.5f) * Mathf.PI; return new Vector3(Mathf.Sin(a) * Mathf.Cos(b), Mathf.Sin(b), Mathf.Cos(a) * Mathf.Cos(b)) * 1480; }); dome = Put("Sky", k.Build("sky"), sky); }

        // ---- 毎コマ ----
        /// <summary>その真下の床の高さ（海もふくむ）</summary>
        public float Under(Vector3 p) { return Mathf.Max(room.Floor(new V3(p.x, p.y, p.z)), p.y > room.sea ? room.sea : -999); }
        /// <summary>水の張った所か（場の床と、海）</summary>
        public bool Wet(Vector3 p) { if (Mathf.Abs(p.y - room.sea) < 0.45f) return true; int i = room.On(new V3(p.x, p.y, p.z), 0.45f); return i >= 0; }
        public void Ripple(Vector3 p, float s) { if (!Wet(p)) return; rip[ripI] = new Vector4(p.x, p.z, 0, s); ripI = (ripI + 1) % rip.Length; }
        public void Flash(Vector3 p, Color c, float r, float sec = 0.28f) { int b = 1; for (int i = 1; i < 4; i++) if (lt[i] <= 0) { b = i; break; } else if (lt[i] < lt[b]) b = i; lp[b] = new Vector4(p.x, p.y, p.z, r); lc[b] = c; lt[b] = ld[b] = sec; }
        public float Moon { get { return moon; } }
        /// <summary>夜明けの進み（0〜1）</summary>
        public float Dawn { get { return dawn; } }
        /// <summary>題の画面のように、塔を遠くから見る時（霧をうすくする）</summary>
        public float wide;
        public void Tick(float dt, World w, Vector3 eye)
        {
            time += dt; for (int i = 0; i < rip.Length; i++) rip[i].z += dt * (w.moon > 0 ? 0.35f : 1); moon = Mathf.Lerp(moon, w.moon > 0 ? 1 : 0, 1 - Mathf.Exp(-9 * dt)); phase = Mathf.MoveTowards(phase, w.clear ? 4.4f : Mathf.Min(4, w.area + 0.5f), dt * 1.2f); dawn = Mathf.MoveTowards(dawn, w.twin.dawn, w.twin.dawn > 0 ? dt : 9); var hp = w.hero.p; int on = room.On(hp, 14); float my = on >= 0 ? room.halls[on].c.y : room.sea;
            // 水鏡：いまいる場の床（登り道では、海）。うつる面が替わる時は、いちど消してから
            if (Mathf.Abs(my - mirY) > 1.5f) { mirK = Mathf.MoveTowards(mirK, 0, dt * 5); if (mirK <= 0.001f) mirY = my; } else { mirY = my; mirK = Mathf.MoveTowards(mirK, 1, dt * 3); } lowY = Mathf.Abs(lowY - my) > 60 ? my : Mathf.Lerp(lowY, my, 1 - Mathf.Exp(-2.2f * dt)); lowT = Mathf.Lerp(lowT, on >= 0 ? 0.55f : 2.6f, 1 - Mathf.Exp(-1.5f * dt));
            tsukiY = Mathf.Abs(tsukiY - hp.y) > 8 ? hp.y : Mathf.Lerp(tsukiY, Mathf.Max(0, hp.y), 1 - Mathf.Exp(-0.5f * dt)); Shader.SetGlobalVector(MD, MoonAt(tsukiY)); dome.position = eye; sea.localPosition = new Vector3(0, room.sea + 0.03f, 0); bed.localPosition = new Vector3(0, room.sea - 7, 0); Alive(dt, w, eye);
            var h = Hero.U(hp); lp[0] = new Vector4(h.x, h.y + 1.1f + blue * 1.4f, h.z, 3.2f + 8 * blue); lc[0] = Vector4.Lerp(new Vector4(0.16f, 0.30f, 0.52f, 0), new Vector4(0.42f, 0.95f, 1.75f, 0), blue); var o = new Vector4[4]; o[0] = lc[0]; for (int i = 1; i < 4; i++) { lt[i] = Mathf.Max(0, lt[i] - dt); float k = ld[i] > 0 ? lt[i] / ld[i] : 0; o[i] = lc[i] * (k * k); if (lt[i] <= 0) lp[i].w = 0.01f; }
            float D = Mathf.SmoothStep(0, 1, dawn); Shader.SetGlobalVectorArray(RIP, rip); Shader.SetGlobalVectorArray(LP, lp); Shader.SetGlobalVectorArray(LC, o); oi = Mathf.MoveTowards(oi, w.tide == 1 || w.tide == 2 ? 1 : 0, dt * 0.4f); Shader.SetGlobalVector(FX, new Vector4(moon, time, D, oi)); Shader.SetGlobalVector(SET, new Vector4(12, lowY, lowT, time)); Shader.SetGlobalVector(MIR, new Vector4(mirY, mirK, room.sea, 0)); Shader.SetGlobalFloat(PH, phase);
            Shader.SetGlobalVector(FOG, Vector4.Lerp(new Vector4(0.085f, 0.215f, 0.570f, Mathf.Lerp(0.0085f, 0.0042f, wide)), new Vector4(0.66f, 0.52f, 0.66f, 0.0060f), D)); Shader.SetGlobalVector(LOW, Vector4.Lerp(new Vector4(0.22f, 0.44f, 0.92f, 0.020f), new Vector4(0.95f, 0.72f, 0.78f, 0.020f), D)); Hue(dt, w);
        }
    }
}
