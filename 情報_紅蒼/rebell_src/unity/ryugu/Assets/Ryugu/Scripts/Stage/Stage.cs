using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>海に置いてある物ぜんぶ：願いごとの貝・網にかかった生き物・くだける岩・空気のたまり・潮の流れ。置き場所は「道の何 m の所から、右へ・上へ何 m」で決める</summary>
    public sealed class Stage
    {
        public enum Near { None = 0, Net = 1, NetWrong = 2, Rock = 3, RockWrong = 4, Valve = 5, ValveWrong = 6, Box = 7 }

        /// <summary>願いごとの貝</summary>
        public sealed class Wish { public int id; public Vector3 p; public Transform t; public Fx.Light glow; public bool got, hidden; public float fly = -1, call; Vector3 from; public void Take(Vector3 at) { got = true; fly = 0; from = at; } public Vector3 From { get { return from; } } }
        /// <summary>からまった網。中にいる物は、ほどくと自由になる</summary>
        public sealed class Net { public Vector3 p; public float r; public Transform t; public Material m; public readonly Untie untie = new Untie(); public Friend friend; public int tag = -1; public float fall = -1, shake; }
        /// <summary>くだける岩のかたまり</summary>
        public sealed class Rocks { public Vector3 p; public float r; public readonly List<Transform> t = new List<Transform>(); public readonly List<Vector4> body = new List<Vector4>(); public bool broken; public int tag = -1; public Friend friend; }
        /// <summary>岩の天井の下にたまった空気。頭を出して、息ができる</summary>
        public sealed class Air { public Vector3 p; public float s; public Transform t; public Fx.Light glow; public bool seen; public float puff; }

        public readonly List<Wish> wishes = new List<Wish>(); public readonly List<Net> nets = new List<Net>(); public readonly List<Rocks> rocks = new List<Rocks>(); public readonly List<Air> airs = new List<Air>(); public readonly List<Friend> friends = new List<Friend>(); public readonly Flow flow = new Flow();
        public readonly Route route; public readonly World world; public readonly Transform root; Material shellMat, silver; public Material ShellMat { get { return shellMat; } } /** ひろった貝・助けた生き物の番号（続きから始めたときの分も入る） */ public readonly List<int> found = new List<int>(), saved = new List<int>(); readonly List<Bit> bits = new List<Bit>(); float time;
        sealed class Bit { public Transform t; public Vector3 v, w; public float life; }
        /// <summary>カメラの場所（see = 泳いでいるときのカメラか）・案内のカメの場所・助けた生き物が待つ所（道の nestFrom〜nestTo のあいだ）・洞窟の奥の部屋（den）</summary>
        public Vector3 eye, guide, nest, den; public bool see; public float nestFrom = 1e9f, nestTo = -1e9f;

        /// <summary>貝をひろった・自由にした・岩をくだいた・ほどけた網・空気に着いた</summary>
        public event System.Action<Wish> Got; public event System.Action<Friend> Freed; public event System.Action<Rocks> Broke; public event System.Action<Net> Untied; public event System.Action<Air> Reached;
        public int Shells { get { return found.Count; } } public int Friends { get { return saved.Count; } }

        public Stage(Level L, Transform parent) { route = L.route; world = L.world; den = L.caveRoom; root = Prop.Make("Stage", null, null, parent, Vector3.zero, Quaternion.identity); shellMat = Prop.Mat(Color.white, 0.30f, Shapes.wishes, false, 0.45f, 1.1f); silver = Prop.Mat(new Color(0.86f, 0.98f, 1.05f), 0.9f, null, false, 0, 0); }

        // ---------- 置く ----------
        public Wish Shell(int id, Vector3 p, bool hidden = false) { var w = new Wish { id = id, p = p, hidden = hidden, t = Prop.Make("Wish " + id, Shapes.Shell(id), shellMat, root, p, Quaternion.Euler(-12, id * 77, 0), 1.25f) }; if (Fx.I != null) w.glow = Fx.I.Lamp(p, 0.62f, new Color(1.0f, 0.78f, 0.46f, 0.55f), hidden ? 0 : 1, 0.3f); w.t.gameObject.SetActive(!hidden); wishes.Add(w); return w; }
        public void Show(Wish w) { w.hidden = false; w.t.gameObject.SetActive(true); if (w.glow != null) w.glow.k = 1; }
        public Net Tangle(Vector3 p, float r, Friend f, int tag = -1) { var m = Prop.Mat(Color.white, 0, Shapes.NetPicture, true, 0, 0.3f); m.SetFloat(Prop.CUT, 0.74f); m.SetFloat(Prop.NEAR, 1); var n = new Net { p = p, r = r, m = m, friend = f, tag = tag, t = Prop.Make("Net", Shapes.Net, m, root, p, Quaternion.Euler(0, 40 * nets.Count, 0), r) }; nets.Add(n); if (f != null) f.Trap(p); return n; }
        public Rocks Pile(Vector3 p, float r, Friend f, int tag = -1)
        {
            var o = new Rocks { p = p, r = r, tag = tag, friend = f }; var d = route.Dir(route.Nearest(p)); for (int i = 0; i < 5; i++) { float a = i * 1.257f + rocks.Count, q = i == 0 ? 0 : r * 0.62f, s = r * (i == 0 ? 0.72f : 0.42f + 0.16f * Mathx.Hash(i, rocks.Count, 3)); var at = p + (Quaternion.LookRotation(d) * new Vector3(Mathf.Cos(a) * q, Mathf.Sin(a) * q, (Mathx.Hash(i, rocks.Count, 5) - 0.5f) * r * 0.5f)); var m = Prop.Mat(new Color(0.78f, 0.70f, 0.74f), 1.25f, Shapes.CrackPicture); o.t.Add(Prop.Make("Rock " + i, Shapes.Boulder(i % 3), m, root, at, Quaternion.Euler(50 * i, 97 * i, 20 * i), s)); o.body.Add(new Vector4(at.x, at.y, at.z, s * 1.02f)); }
            rocks.Add(o); if (f != null) f.Trap(f.home); return o;
        }
        public Air Pocket(float s, Vector3 p, float r = 2.2f) { var k = new MeshKit { color = new Color(1, 1, 1, 1) }; k.Patch(28, 3, (u, v) => { float a = u * Mathf.PI * 2, q = r * v * (1 + 0.05f * Mathf.Sin(a * 5) * v); return new Vector3(Mathf.Cos(a) * q, 0.05f * Mathf.Sin(a * 3 + v * 4), Mathf.Sin(a) * q); }, (u, v) => { float w = Mathf.Sin(u * 44 + v * 7) * 0.5f + 0.5f; return Color.Lerp(new Color(0.58f, 0.86f, 0.94f, 1), new Color(1, 1, 1, 1), w * v); }); var a = new Air { p = p, s = s, t = Prop.Make("Air", k.Build("Air"), silver, root, p, Quaternion.identity) }; if (Fx.I != null) a.glow = Fx.I.Lamp(p - Vector3.up * 0.5f, 2.6f, new Color(0.62f, 0.94f, 1.0f, 0.42f), 1, 0.25f); airs.Add(a); return a; }

        // ---------- 進める ----------
        /// <param name="body">泳いでいる人の場所</param><param name="lead">0 紅, 1 蒼</param><param name="hold">わざを押している</param><param name="dash">紅がくだいている最中</param>
        public Near Tick(float dt, Vector3 body, Vector3 vel, int lead, bool hold, bool dash, out float part, out Net at)
        {
            time += dt; var near = Near.None; part = 0; at = null; var fx = Fx.I;
            foreach (var w in wishes)
            {
                if (w.hidden) continue; if (w.got) { if (w.fly < 0 || w.fly >= 1) continue; w.fly = Mathf.Min(1, w.fly + dt / 0.42f); float e = w.fly * w.fly; w.t.position = Vector3.Lerp(w.From, body + Vector3.up * 0.3f, e) + Vector3.up * Mathf.Sin(w.fly * Mathf.PI) * 0.5f; w.t.localScale = Vector3.one * (1.25f * (1 - e * 0.85f)); w.t.Rotate(0, 720 * dt, 0, Space.World); if (w.fly >= 1) { w.t.gameObject.SetActive(false); if (fx != null) fx.Sparkle(body + Vector3.up * 0.3f, new Color(1.0f, 0.88f, 0.55f), 14, 1.6f, 0.08f); } continue; }
                float q = Mathf.Sin(time * 1.3f + w.id); w.t.position = w.p + Vector3.up * (0.07f * q); w.t.rotation = Quaternion.Euler(-10 + 5 * q, w.id * 77 + 16 * time, 3 * q); float d = (w.p - body).magnitude; w.call = Mathf.Max(0, w.call - dt); if (w.glow != null) { w.glow.p = w.p; w.glow.k = 0.75f + 0.25f * q + 1.6f * Mathf.Min(1, w.call); w.glow.r = 0.62f + 1.2f * Mathf.Min(1, w.call); }
                if (fx != null && d < 26 && Mathx.Hash(w.id, (int)(time * 60), 2) < dt * 1.6f) fx.Add(new Fx.P { k = Fx.Kind.Spark, p = w.p + new Vector3(0.5f * (Mathx.Hash((int)(time * 91), 1, 1) - 0.5f), 0.45f * (Mathx.Hash((int)(time * 91), 2, 1) - 0.3f), 0.5f * (Mathx.Hash((int)(time * 91), 3, 1) - 0.5f)), v = Vector3.up * 0.25f, r = 0.10f, life = 0.8f, drag = 1, c = new Color(1.0f, 0.90f, 0.60f) });
                if (d < 1.55f) { w.Take(w.t.position); if (w.glow != null) { fx.lights.Remove(w.glow); w.glow = null; } found.Add(w.id); Got?.Invoke(w); }
            }
            foreach (var n in nets)
            {
                if (n.fall >= 0) { n.fall += dt / 1.5f; if (n.t != null) { float k = Mathf.Clamp01(n.fall); n.t.position += new Vector3(0.12f, -0.55f - 0.5f * k, 0) * dt; n.t.localScale = Vector3.one * n.r * (1 + 0.55f * k); n.t.Rotate(18 * dt, 30 * dt, 0); n.m.SetFloat(Prop.CUT, 0.74f + 0.28f * k); if (n.fall >= 1) { Prop.Kill(n.t.gameObject); n.t = null; } } continue; }
                float d = (n.p - body).magnitude; bool close = d < n.r + 1.7f; if (close) { near = lead == 1 ? Near.Net : Near.NetWrong; at = n; } bool done = n.untie.Tick(dt, close && lead == 1, hold); if (close) part = n.untie.Part; n.shake = Mathf.Max(0, Mathf.Sin(time * 1.1f + n.p.z) - 0.55f) * 2 + n.untie.Part; float a = n.shake * 0.05f * n.r; n.t.position = n.p + new Vector3(Mathf.Sin(time * 23), Mathf.Sin(time * 19 + 1), Mathf.Sin(time * 21 + 2)) * a; n.t.localScale = Vector3.one * n.r * (1 + 0.10f * n.untie.Part * Mathf.Sin(time * 14));
                if (done) { n.fall = 0; if (fx != null) { fx.Bubbles(n.p, 26, n.r * 0.7f, Vector3.up * 0.8f, 0.07f); fx.Sparkle(n.p, new Color(0.62f, 0.86f, 1.0f), 22, 2.6f, 0.10f); fx.Ring(n.p, (n.p - body).normalized, new Color(0.62f, 0.88f, 1.0f), 0.4f, 4.5f, 0.6f); } if (n.friend != null) Release(n.friend); Untied?.Invoke(n); }
            }
            foreach (var o in rocks) { if (o.broken) continue; float d = (o.p - body).magnitude; if (d > o.r + 3) continue; if (d < o.r + 2.1f) near = lead == 0 ? Near.Rock : Near.RockWrong; if (dash && d < o.r + 1.0f) Smash(o, vel); }
            foreach (var a in airs) { float d = (a.p - body).magnitude; if (fx != null && d < 40) { a.puff -= dt; if (a.puff <= 0) { a.puff = 0.35f; fx.Bubbles(a.p + new Vector3((Mathx.Hash((int)(time * 9), 1, 7) - 0.5f) * 2.6f, -2.6f, (Mathx.Hash((int)(time * 9), 2, 7) - 0.5f) * 2.6f), 2, 0.3f, Vector3.up * 0.8f, 0.05f); } } if (d < 3.4f && !a.seen) { a.seen = true; Reached?.Invoke(a); } }
            foreach (var b in bits) if (see) Aside(b, body, dt); for (int i = 0; i < bits.Count; i++) { var b = bits[i]; b.life -= dt; if (b.life <= 0) { Prop.Kill(b.t.gameObject); bits.RemoveAt(i--); continue; } b.v = Mathx.Damp(b.v, Vector3.down * 0.7f, 0.35f, dt); b.t.position += b.v * dt; b.t.Rotate(b.w * dt); if (b.life < 0.8f) b.t.localScale *= Mathf.Pow(0.12f, dt); }
            foreach (var f in friends) f.Tick(dt, time, body, vel, this); return near;
        }
        /// <summary>くだける岩に、体がめりこまないようにする</summary>
        public void Block(ref Vector3 p, float r, ref Vector3 vel) { foreach (var o in rocks) { if (o.broken || (o.p - p).sqrMagnitude > (o.r + 4) * (o.r + 4)) continue; foreach (var b in o.body) { var v = p - (Vector3)b; float d = v.magnitude, m = b.w + r; if (d >= m || d < 1e-4f) continue; v /= d; p += v * (m - d); float s = Vector3.Dot(vel, v); if (s < 0) vel -= v * s; } } }
        /// <summary>かけらを、カメラから泳ぐ人までの見通しの外へ、水のいきおいでおし出す</summary>
        void Aside(Bit b, Vector3 body, float dt) { var line = body - eye; float u = Mathf.Clamp01(Vector3.Dot(b.t.position - eye, line) / Mathf.Max(line.sqrMagnitude, 0.01f)); var side = b.t.position - eye - line * u; float need = b.t.lossyScale.x + 0.8f, d = side.magnitude; if (d < need) b.v += side / Mathf.Max(d, 0.05f) * ((need - d) * 90 * dt); }
        void Smash(Rocks o, Vector3 vel)
        {
            o.broken = true; var fx = Fx.I; if (fx != null) { fx.Dust(o.p, new Color(0.62f, 0.56f, 0.60f, 0.65f), 14, o.r * 0.7f, 0.9f); fx.Sparkle(o.p, new Color(1.0f, 0.62f, 0.30f), 34, 5.5f, 0.12f); fx.Flash(o.p, new Color(1.2f, 0.72f, 0.42f), 2.8f, 0.30f); fx.Ring(o.p, vel, new Color(1.0f, 0.72f, 0.52f), 0.6f, 9, 0.45f); fx.Bubbles(o.p, 30, o.r * 0.6f, vel * 0.25f, 0.09f); }
            var dir = vel.sqrMagnitude > 0.1f ? vel.normalized : Vector3.forward; foreach (var t in o.t) Prop.Clear(t.GetComponent<MeshRenderer>().sharedMaterial); foreach (var t in o.t) for (int i = 0; i < 3; i++) { var b = i == 0 ? t : Object.Instantiate(t.gameObject, root).transform; if (i > 0) { b.gameObject.hideFlags = HideFlags.DontSave; b.position += i == 1 ? new Vector3(0.3f, 0.3f, 0.1f) : new Vector3(-0.25f, 0.1f, -0.3f); } b.localScale *= i == 0 ? 0.52f : 0.34f; var h = new Vector3(Mathx.Hash(bits.Count, 1, 4) - 0.5f, Mathx.Hash(bits.Count, 2, 4) - 0.3f, Mathx.Hash(bits.Count, 3, 4) - 0.5f); bits.Add(new Bit { t = b, v = (t.position - o.p) * 3.2f + dir * 4.5f + h * 5, w = h * 420, life = 2.1f + h.x }); }
            o.t.Clear(); if (o.friend != null) Release(o.friend); Broke?.Invoke(o);
        }
        void Release(Friend f) { f.Free(); if (!f.Counts) return; saved.Add(f.id); Freed?.Invoke(f); }

        /// <summary>蒼が耳をすます：近くの、まだひろっていない貝が、光って答える。返すのは、答えた貝</summary>
        public List<Wish> Listen(Vector3 p, float reach = 46) { var r = new List<Wish>(); foreach (var w in wishes) if (!w.got && !w.hidden && (w.p - p).sqrMagnitude < reach * reach) { w.call = 3.2f; r.Add(w); } return r; }
        public Air NearAir(Vector3 p, float r = 3.4f) { foreach (var a in airs) if ((a.p - p).sqrMagnitude < r * r) return a; return null; }
        public void Clear() { if (root != null) Prop.Kill(root.gameObject); }
    }
}
