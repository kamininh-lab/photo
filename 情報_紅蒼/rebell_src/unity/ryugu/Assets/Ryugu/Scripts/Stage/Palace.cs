using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>竜宮の広間。ひろった願いが、一つずつ灯になる。カメの運んでくる箱を「あける」と、むかしの姿の幻が光り、「おいていく」と、門の向こうへ灯がつづいていく</summary>
    public sealed class Palace
    {
        sealed class Lamp { public Vector3 p, from; public int wish; public Transform t; public Fx.Light glow; public float fly = -1, wait, age, rise; }
        public readonly Vector3 hall, gate, boxAt; public readonly Transform root, box, lid; readonly World world; readonly Material pearl, lit, mirage; readonly Transform ghost; readonly List<Lamp> lamps = new List<Lamp>(); readonly Vector3[] place; readonly List<Fx.Light> trail = new List<Fx.Light>(); readonly Vector3[] bits; float open, openTo, show = -1, far = -1, all = -1; int farNow; Fx.Light boxGlow, dream; Fx.Beam column; float since = -1; /** 箱があく前の、ふたのふるえ（0〜1） */ public float stir; /** とじたまま、また眠っていく（0〜1） */ public float rest; /** カメに運ばれているあいだの灯（0〜1） */ public float carried;
        /// <summary>何番目の灯がともったか（鐘の音に使う）</summary>
        public event System.Action<int> Lit; int count;
        public int Count { get { return count; } } public bool Busy { get { foreach (var l in lamps) if (l.fly < 1) return true; return false; } } /** 幻が消えた・いちばん奥の灯までともった */ public bool Done { get { return show >= 1 || far >= 1; } }

        public Palace(Level L, Transform parent, Shader mirageShader)
        {
            world = L.world; hall = L.hall; gate = L.gate; root = Prop.Make("Palace", null, null, parent, Vector3.zero, Quaternion.identity); pearl = Prop.Mat(new Color(1.0f, 0.95f, 0.84f), 0.75f, Shapes.wishes, false, 0.45f, 1.2f); lit = Prop.Mat(new Color(1.0f, 0.90f, 0.70f), 1.5f, Shapes.wishes);
            place = Places(L);
            boxAt = Rest(gate + new Vector3(0, 7, -10.6f)); box = Prop.Make("Box", null, null, root, boxAt, Quaternion.Euler(0, 180, 0)); Prop.Make("Body", Shapes.BoxBody, Prop.Mat(Color.white, 0, null, false, 0.35f, 0.8f), box, Vector3.zero, Quaternion.identity); lid = Prop.Make("Lid", Shapes.BoxLid, Prop.Mat(Color.white, 0, null, false, 0.35f, 0.8f), box, new Vector3(0, 0.20f, 0), Quaternion.identity); Prop.Make("Inside", Shapes.BoxLight, Prop.Mat(new Color(1.0f, 0.90f, 0.62f), 1.7f), box, Vector3.zero, Quaternion.identity); box.gameObject.SetActive(false);
            mirage = new Material(mirageShader) { hideFlags = HideFlags.HideAndDontSave }; var m = Old(out bits); m.bounds = new Bounds(new Vector3(0, 10, 0), Vector3.one * 60); ghost = Prop.Make("Mirage", m, mirage, root, gate, Quaternion.identity); ghost.gameObject.SetActive(false);
        }
        /// <summary>灯の場所のうち、はじめの 12 か所は、まわりの壁</summary>
        public const int WALLS = 12; const float FIRST = 0.4f, FLY = 1.7f;
        static readonly int[] WEIGHT = { 6, 9, 5, 4, 0, 11, 2, 7, 10, 3, 1, 8 };
        /// <summary>n 個ともすときの、i 番目の灯の場所。左右 1 つずつの組で選び、うしろの壁 → 門のわき → 段の上 → 屋根、の順にともす</summary>
        public static int Seat(int i, int n) { var q = new List<int>(); for (int k = 0; k < (n + 1) / 2; k++) q.Add(WEIGHT[k]); q.Sort(); return q[i / 2] * 2 + (i & 1); }
        static float Every(int n) { return Mathf.Clamp(8f / n, 0.34f, 0.9f); }
        /// <summary>二人のあいだを、ゆっくりのぼる長さ。はじめの 1 つは、顔の前で少しとどまる</summary>
        static float Rise(int i) { return i == 0 ? 1.7f : 1.0f; }
        /// <summary>i 番目の灯が、ともる時刻（秒）</summary>
        public static float Arrive(int i, int n) { return FIRST + i * Every(n) + Rise(i) + FLY; }
        /// <summary>灯の場所（24 か所）。偶数と奇数で、右と左</summary>
        public static Vector3[] Places(Level L)
        {
            var place = new Vector3[24]; var world = L.world; Vector3 hall = L.hall, gate = L.gate;
            int n = 0;
            for (int i = 0; i < 12; i++) { float a = ((i & 1) == 0 ? 1 : -1) * (128 - 19 * (i / 2)) * Mathf.Deg2Rad; place[n++] = Wall(world, hall, Mathf.Sin(a), Mathf.Cos(a), 3.2f + 4.6f * Mathx.Hash(i, 5, 12) + (i / 2) * 0.6f); }
            for (int i = 0; i < 6; i++) { float x = ((i & 1) == 0 ? -1 : 1) * (6.4f + 1.6f * (i / 2)), z = gate.z - 8.6f + 2.0f * (i / 2); place[n++] = Top(world, new Vector3(x, gate.y + 8, z)); }
            for (int i = 0; i < 6; i++) { float e = (i & 1) == 0 ? -1 : 1; place[n++] = i < 2 ? gate + new Vector3(e * 6.4f, 6.2f, -3.2f) : i < 4 ? gate + new Vector3(e * 14.4f, 13.6f, -1.6f) : gate + new Vector3(e * 9.4f, 18.6f, -1.2f); }
            return place;
        }
        public void Kill() { Prop.Kill(root.gameObject); Prop.Kill(mirage); }
        static Vector3 Top(World world, Vector3 p) { for (int i = 0; i < 160 && world.Dist(p) > 0.30f; i++) p.y -= 0.1f; return p + Vector3.up * 0.16f; }
        /** 砂の上に、じかに置く所 */ Vector3 Rest(Vector3 p) { p = Top(world, p); for (int i = 0; i < 80 && world.Dist(p) > 0.02f; i++) p.y -= 0.01f; return p + Vector3.down * 0.015f; }
        static Vector3 Wall(World world, Vector3 hall, float x, float z, float up) { var p = hall + Vector3.up * up; var d = new Vector3(x, 0, z); for (int i = 0; i < 200 && world.Dist(p) > 0.42f; i++) p += d * 0.15f; return p; }

        /// <summary>ひろった願い（番号）を、灯にしはじめる</summary>
        /// <param name="from">願いが、うかび上がる所（二人のあいだ）</param>
        public void Begin(List<int> wishes, Vector3 from)
        {
            int n = Mathf.Min(wishes.Count, place.Length); for (int i = 0; i < n; i++) { float a = wishes[i] * 2.4f; lamps.Add(new Lamp { p = place[Seat(i, n)], wish = wishes[i], wait = FIRST + i * Every(n), rise = Rise(i), from = from + new Vector3(Mathf.Sin(a) * 0.10f, 0, Mathf.Cos(a) * 0.08f) }); }
        }
        /// <summary>途中から来たときなど、はじめから全部ともしておく</summary>
        public void All(List<int> wishes) { Begin(wishes, hall); foreach (var l in lamps) { l.wait = 0; l.from = l.p; Start(l); l.age = l.rise + FLY; l.fly = 0.999f; } }
        void Start(Lamp l) { l.fly = 0; l.t = Prop.Make("Lamp " + l.wish, Shapes.Shell(l.wish), pearl, root, l.from, Quaternion.identity, 1.1f); if (Fx.I != null) { l.glow = Fx.I.Lamp(l.from, 0.7f, new Color(1.25f, 0.80f, 0.42f, 0.8f), 1, 0.22f); l.glow.reach = 12; } }

        /// <summary>願いのことばのこさ。二人のあいだをのぼる間は、貝に書いてある字が読めるので、飛びたってから出す</summary>
        public static float Voice(float age, float rise) { float t = age - rise; return Mathx.Step(0.1f, 0.6f, t) * (1 - Mathx.Step(3.0f, 4.0f, t)); }
        /// <summary>いま灯になりかけている願いの、番号と画面の中の場所（0〜1）とこさ。「番号,横,たて,こさ;…」</summary>
        public string Words(Camera cam)
        {
            var o = new System.Text.StringBuilder(); var N = System.Globalization.CultureInfo.InvariantCulture; foreach (var l in lamps) { float k = l.fly < 0 ? 0 : Voice(l.age, l.rise); if (k <= 0) continue; var v = cam.WorldToViewportPoint(l.t.position + Vector3.up * 0.3f); if (v.z < 0.3f || v.x < -0.1f || v.x > 1.1f || v.y < -0.1f || v.y > 1.1f) k = 0; o.Append(l.wish).Append(',').Append(v.x.ToString("0.0000", N)).Append(',').Append((1 - v.y).ToString("0.0000", N)).Append(',').Append(k.ToString("0.00", N)).Append(';'); } return o.ToString();
        }

        /// <summary>箱のふたの置き方（箱の中の向きで。二人のいる手前が +z）。0 = とじている, 1 = あききった。向こう側のふちを軸に立ち上がるので、光は二人の顔へ向く</summary>
        public static void LidAt(float e, out Vector3 p, out Quaternion q) { var hinge = new Vector3(0, 0.20f, -0.168f); q = Quaternion.Euler(-104 * e, 0, 0); p = hinge + q * (new Vector3(0, 0.20f, 0) - hinge); }
        /// <summary>あけてから t 秒めの、幻の明るさ。下から近くに見あげるとき（顔のカットのあいだに切りかえる）は、線の色が白くとばないように落とす</summary>
        public static float Veil(float t) { return (t < 6.6f ? 1.15f : 0.80f) * (1 - Mathx.Step(8.7f, 11.3f, t - LAG)); }
        const float LAG = 0.4f;
        /// <summary>カメが箱を運んでくる長さと、門の奥で箱をのせる時刻（秒）</summary>
        public const float FERRY = 9.5f, LOAD = 4.4f;
        /// <summary>飛びたってから t 秒めの、カメの場所</summary>
        public static Vector3 Ferry(float t, Vector3 from, Vector3 gate, Vector3 box)
        {
            Vector3 far = gate + new Vector3(0, 3.4f, 8), end = box + new Vector3(0, 1.05f, 0.9f); float k = Mathx.Step(0, LOAD, t), q = Mathx.Step(LOAD, FERRY, t); return t < LOAD ? Vector3.Lerp(from, far, k) + Vector3.up * Mathf.Sin(k * Mathf.PI) * 1.2f : Curve(far, far + new Vector3(0, 0, -9), end + new Vector3(-5, 0.6f, 2), end, q);
        }
        static Vector3 Curve(Vector3 a, Vector3 b, Vector3 c, Vector3 d, float t) { float u = 1 - t; return a * (u * u * u) + b * (3 * u * u * t) + c * (3 * u * t * t) + d * (t * t * t); }
        /// <summary>運んでくるあいだの、箱の灯の明るさ（0〜1）</summary>
        public static float Beacon(float t) { return Mathx.Step(LOAD + 0.2f, LOAD + 1.2f, t) * (1 - Mathx.Step(FERRY + 0.1f, FERRY + 0.95f, t)); }
        /// <summary>遊ぶ人が、箱を運んでくるカメをむかえる所</summary>
        public static Vector3 Await(Vector3 box) { return box + new Vector3(-1.4f, 2.35f, -2.9f); }
        public void Bring(Vector3 p, Quaternion q) { box.gameObject.SetActive(true); box.SetPositionAndRotation(p, q); }
        public void Open() { openTo = 1; show = 0; since = 0; if (Fx.I != null) { Fx.I.beams.Add(column = new Fx.Beam { a = box.position + Vector3.up * 0.15f, b = box.position + new Vector3(0.1f, 6.5f, -1.4f), wide = 0.20f, n = 9, c = new Color(1.25f, 0.92f, 0.50f, 0.42f) }); dream = Fx.I.Lamp(gate + new Vector3(0, 2.4f, -8.0f), 0.01f, new Color(1.35f, 0.66f, 0.36f, 0.9f), 0, 0); dream.reach = 19; Fx.I.Flash(box.position + Vector3.up * 0.3f, new Color(1.3f, 0.98f, 0.62f), 1.5f, 0.55f); Fx.I.Bubbles(box.position + Vector3.up * 0.3f, 30, 0.22f, Vector3.up * 3.4f, 0.055f); } }
        /// <summary>箱をとじたまま、おいていく。門の向こうへ、灯が一つずつつづき、カメたちが、それにそって帰っていく</summary>
        public void Leave() { far = 0; farNow = 0; herd = new Turtle[WAYS.Length]; for (int k = 0; k < herd.Length; k++) { var g = new GameObject("Home " + k) { hideFlags = HideFlags.DontSave }; g.SetActive(false); g.transform.SetParent(root, false); g.transform.localScale = Vector3.one * SIZE[k]; var t = herd[k] = g.AddComponent<Turtle>(); t.shader = Prop.toon; t.tint = new Color(1.06f, 1.0f, 0.94f); t.phase = k * 2.1f; t.effort = 0.55f + 0.1f * k; } }
        /// <summary>門の向こうへつづく灯の数</summary>
        public const int TRAIL = 11;
        /// <summary>i 番目の灯の場所と、大きさ（w）。遠いほど、低く、小さい</summary>
        public static Vector4 Trail(int i, Vector3 gate) { float z = 7 + 6 * i + 0.9f * i * i, d = z + 18; return new Vector4(gate.x + Mathf.Sin(i * 0.62f) * (0.190f - 0.013f * i) * d, gate.y + 2.9f + (0.165f - 0.026f * i) * d, gate.z + z, (0.056f - 0.0030f * i) * d); }
        /// <summary>i 番目の灯がともる時刻（おいてから、秒）。はじめはゆっくり、だんだんせまく</summary>
        public static float TrailAt(int i) { return 0.6f + 4.3f * Mathf.Pow(i / 10f, 0.85f); }
        /// <summary>帰っていくカメの道。門の柱のかげから出て、灯の少し下を、沖へ</summary>
        static readonly Route[] WAYS = { Way(-11.5f, 4.2f, 17, -4.6f, 4.7f, 17.8f, 1.2f, -1.7f, 2), Way(14, 6.4f, 18, 6.0f, 5.6f, 21, -1.8f, -2.6f, 3), Way(-14.5f, 8.0f, 19.5f, -7.0f, 7.6f, 22, 2.2f, 1.9f, 4) };
        static readonly float[] AT = { 0.25f, 0.8f, 1.4f }, SIZE = { 1.45f, 1.2f, 1.6f }; Turtle[] herd; float gone;
        static Route Way(float x0, float y0, float z0, float x1, float y1, float z1, float dx, float dy, int first)
        {
            var n = new List<Route.Node> { new Route.Node(x0, y0, z0, 1, 0), new Route.Node(x1, y1, z1, 1, 0) }; for (int i = first; i < TRAIL; i += 2) { var p = Trail(i, Vector3.zero); n.Add(new Route.Node(p.x + dx, p.y + dy, p.z, 1, 0)); } return new Route(n.ToArray());
        }
        /// <summary>k 番目のカメの、s 秒めの場所</summary>
        public static Vector3 Home(int k, float s, Vector3 gate) { s = Mathf.Max(0, s - AT[k]); return gate + WAYS[k].At(6.6f * s * s / (s + 0.5f)); }
        static Quaternion HomeTurn(int k, float s) { s = Mathf.Max(0, s - AT[k]); float m = 6.6f * s * s / (s + 0.5f); var d = WAYS[k].Dir(m + 1); var e = WAYS[k].Dir(m + 5); return Quaternion.LookRotation(d) * Quaternion.Euler(0, 0, -0.9f * Vector3.SignedAngle(new Vector3(d.x, 0, d.z), new Vector3(e.x, 0, e.z), Vector3.up)); }

        public void Tick(float dt, float time)
        {
            if (all >= 0) all += dt; float wave = all < 0 ? 0 : 0.22f + 0.78f * Mathx.Step(0, 0.25f, all) * Mathf.Exp(-1.3f * Mathf.Max(0, all - 0.25f));
            foreach (var l in lamps)
            {
                if (l.fly < 0) { l.wait -= dt; if (l.wait > 0) continue; Start(l); } l.age += dt;
                if (l.fly < 1)
                {
                    // 二人のあいだを、ゆっくりのぼってから、それぞれの場所へ飛んでいく
                    float was = l.fly, r = Mathf.Min(1, l.age / l.rise); l.fly = Mathf.Clamp01((l.age - l.rise) / FLY); float e = l.fly * l.fly * (3 - 2 * l.fly); var p = Vector3.Lerp(l.from + Vector3.up * (0.95f * r * (2 - r)), l.p, e) + Vector3.up * (Mathf.Sin(l.fly * Mathf.PI) * 2.2f); l.t.position = p; if (l.glow != null) l.glow.p = p; if (Fx.I != null && Mathx.Hash((int)(time * 120), l.wish, 1) < (l.fly > 0 ? 0.6f : 0.25f)) Fx.I.Add(new Fx.P { k = Fx.Kind.Spark, p = p, v = Vector3.down * 0.2f, r = l.fly > 0 ? 0.10f : 0.035f, life = 1.1f, drag = 1, c = new Color(1.0f, 0.82f, 0.5f) });
                    if (l.fly >= 1 && was < 1) { count++; l.t.GetComponent<MeshRenderer>().sharedMaterial = lit; if (count == lamps.Count) all = 0; Lit?.Invoke(count); if (Fx.I != null) Fx.I.Sparkle(l.p, new Color(1.0f, 0.86f, 0.55f), 12, 1.5f, 0.09f); }
                }
                else l.t.position = l.p + Vector3.up * 0.05f * Mathf.Sin(time * 0.9f + l.wish);
                var look = hall + Vector3.up * 3 - l.t.position; look.y *= 0.3f; l.t.rotation = Quaternion.LookRotation(look.normalized) * Quaternion.Euler(-8, 0, 4 * Mathf.Sin(time * 0.7f + l.wish)); l.t.localScale = Vector3.one * Mathf.Lerp(0.75f, 1.7f, l.fly); if (l.glow != null) { l.glow.p = l.t.position; l.glow.r = (0.7f + 2.5f * l.fly) * (1 + 0.55f * wave); l.glow.k = (0.55f + 0.45f * Mathf.Sin(time * 1.1f + l.wish * 1.9f) * 0.3f + 0.45f * l.fly) * (1 + 0.9f * wave) * (l.p.y < hall.y + 2.2f ? Mathf.Lerp(1, 0.58f, l.fly) : 1); }
            }
            // ふたが、かたかたとふるえて、すきまから光がもれる → ぱっとあく
            if (open < openTo || stir > 0) { open = Mathf.Min(openTo, open + dt / 0.9f); LidAt(open > 0 ? 1 - Mathf.Pow(1 - open, 3) : 0.045f * stir * (0.55f + 0.45f * Mathf.Sin(time * 34)), out var lp, out var lq); lid.localPosition = lp; lid.localRotation = lq; } if (since >= 0) since += dt;
            if (box.gameObject.activeSelf && boxGlow == null && Fx.I != null) { boxGlow = Fx.I.Lamp(box.position, 1.0f, new Color(0.52f, 0.36f, 0.20f, 0.5f), 1, 0.2f); boxGlow.reach = 5; } if (boxGlow != null) { float burst = since < 0 ? 0 : Mathf.Min(1, since / 0.15f) * Mathf.Exp(-0.55f * since); boxGlow.p = box.position + Vector3.up * 0.25f; boxGlow.c = Color.Lerp(new Color(0.52f, 0.36f, 0.20f, 0.5f), new Color(1.20f, 0.74f, 0.36f, 0.75f), Mathf.Max(burst, 0.35f * stir * (1 - open))); boxGlow.c = Color.Lerp(boxGlow.c, new Color(1.10f, 0.72f, 0.38f, 0.7f), 0.8f * carried); boxGlow.r = 1 + 0.4f * stir * (1 - open) + 0.5f * open + 1.1f * burst + 1.3f * carried; boxGlow.reach = 5 + 9 * open + 4 * carried; boxGlow.k = 1 - 0.7f * rest; } if (column != null) column.k = Mathx.Step(0, 0.2f, since) * (1 - Mathx.Step(1.4f, 4.6f, since));
            if (show >= 0 && show < 1)
            {
                const float LEN = 11.5f + LAG; show = Mathf.Min(1, show + dt / LEN); float s = show * LEN - LAG; ghost.gameObject.SetActive(show < 1); mirage.SetFloat("_Rise", -1 + 34 * Mathx.Step(0.5f, 4.2f, s)); float k = 1 - Mathx.Step(8.7f, 11.3f, s); mirage.SetFloat("_K", Veil(s + LAG)); if (dream != null) { dream.k = 1.2f * k * Mathx.Step(0.6f, 3.6f, s) * (0.92f + 0.08f * Mathf.Sin(time * 2.3f)); dream.p = gate + new Vector3(0, 2.4f, -8.0f); } if (Fx.I != null && s < 8.6f) { float want = (s < 1.4f ? 46 : 17) * dt; int m = (int)want + (Mathx.Hash((int)(time * 613), 1, 8) < want - (int)want ? 1 : 0); for (int i = 0; i < m; i++) { float H(int z) { return Mathx.Hash((int)(time * 1171) + i * 37, z, 6); } Fx.I.Add(new Fx.P { k = Fx.Kind.Spark, p = box.position + new Vector3((H(1) - 0.5f) * 0.36f, 0.24f, (H(2) - 0.5f) * 0.26f), v = new Vector3((H(3) - 0.5f) * 2.0f, 1.5f + 1.5f * H(4), (H(5) - 0.7f) * 1.5f), r = 0.022f + 0.055f * H(6) * H(6), life = 2.8f + 1.6f * H(7), drag = 0.6f, rise = 0.20f, seed = H(1), c = new Color(1.0f, 0.80f, 0.46f) }); } }      // 箱から立ちのぼる、光の粒
                if (Fx.I != null && s > 8.3f && s < 11.2f) for (int i = 0; i < 3; i++) { var p = gate + bits[(int)(Mathx.Hash((int)(time * 977), i, 3) * bits.Length) % bits.Length]; Fx.I.Bubbles(p, 3, 0.4f, Vector3.up * 1.4f, 0.11f); }
            }
            if (far >= 0 && far < 1)
            {
                far = Mathf.Min(1, far + dt / 8.0f); while (farNow < TRAIL && far * 8 >= TrailAt(farNow)) { int i = farNow++; var q = Trail(i, gate); if (Fx.I != null) { var l = Fx.I.Lamp(q, q.w, new Color(1.3f, 0.86f, 0.48f, 0.95f), 0.01f, 0.2f); trail.Add(l); Fx.I.Sparkle(q, new Color(1, 0.86f, 0.55f), 8, 1.2f, 0.10f); } Lit?.Invoke(100 + i); }
            }
            if (herd != null && gone < 15) { gone += dt; for (int k = 0; k < herd.Length; k++) { var t = herd[k].transform; t.SetPositionAndRotation(Home(k, gone, gate), HomeTurn(k, gone)); bool on = gone > AT[k] && gone < 15; if (on != t.gameObject.activeSelf) t.gameObject.SetActive(on); } }
            foreach (var l in trail) l.k = Mathf.Min(1, l.k + dt / 0.5f);
        }

        // ---------- むかしの姿（光の線） ----------
        static Mesh Old(out Vector3[] bits)
        {
            var m = new MeshKit(); var L = new List<Vector3>(); var gold = new Color(1.0f, 0.72f, 0.30f, 0.62f); var red = new Color(1.0f, 0.34f, 0.20f, 0.55f); var jade = new Color(0.36f, 0.95f, 0.78f, 0.45f); void Line(Vector3 a, Vector3 b, float r, Color c) { m.color = c; m.Tube(new[] { a, (a + b) / 2, b }, v => r, 4); L.Add(a); L.Add(b); L.Add((a + b) / 2); }
            Vector3 Edge(float y, float half, float lift, float z, float u) { float x = u * 2 - 1, e = Mathf.Abs(x); return new Vector3(x * half, y + lift * e * e * e, z); }
            void Roof(float y, float half, float deep, float tall, float lift)
            {
                const int K = 22; for (int s = -1; s <= 1; s += 2) for (int i = 0; i < K; i++) { float a = (float)i / K, b = (float)(i + 1) / K; Line(Edge(y, half, lift, s * deep, a), Edge(y, half, lift, s * deep, b), 0.10f, gold); Line(Edge(y + tall, half * 0.62f, lift * 0.9f, 0, a), Edge(y + tall, half * 0.62f, lift * 0.9f, 0, b), 0.12f, gold); if (s < 0) { Line(Edge(y, half, lift, -deep, a), Edge(y + tall, half * 0.62f, lift * 0.9f, 0, a), 0.045f, jade); Line(Edge(y - 0.5f, half * 0.98f, lift, -deep * 0.98f, a), Edge(y - 0.5f, half * 0.98f, lift, -deep * 0.98f, b), 0.06f, red); } }
                m.color = new Color(0.30f, 0.62f, 0.55f, 0.16f); m.Patch(K, 1, (u, v) => Vector3.Lerp(Edge(y, half, lift, -deep, u), Edge(y + tall, half * 0.62f, lift * 0.9f, 0, u), v)); for (int e = -1; e <= 1; e += 2) { var p = Edge(y + tall, half * 0.62f, lift * 0.9f, 0, e < 0 ? 0 : 1); Line(p, p + new Vector3(-e * 0.6f, 1.5f, 0), 0.13f, gold); Line(p + new Vector3(-e * 0.6f, 1.5f, 0), p + new Vector3(e * 0.5f, 2.0f, 0), 0.08f, gold); }
                for (int i = 0; i <= 8; i++) { var p = Edge(y, half * 0.94f, lift, -deep, i / 8f) - Vector3.up * 1.5f; Line(p + Vector3.up * 1.5f, p + Vector3.up * 0.45f, 0.03f, gold); m.color = new Color(1.0f, 0.66f, 0.30f, 0.85f); m.Ball(p, new Vector3(0.30f, 0.40f, 0.30f), 8, 6); L.Add(p); }
            }
            void Floor(float y0, float y1, float half, float z, int n) { for (int i = 0; i <= n; i++) { float x = Mathf.Lerp(-half, half, (float)i / n); Line(new Vector3(x, y0, z), new Vector3(x, y1, z), 0.17f, red); } for (int k = 0; k < 3; k++) Line(new Vector3(-half, Mathf.Lerp(y0, y1, k == 0 ? 0.04f : k == 1 ? 0.80f : 0.96f), z), new Vector3(half, Mathf.Lerp(y0, y1, k == 0 ? 0.04f : k == 1 ? 0.80f : 0.96f), z), 0.09f, k == 1 ? gold : red); m.color = new Color(1.0f, 0.55f, 0.22f, 0.10f); m.Patch(1, 1, (u, v) => new Vector3(Mathf.Lerp(-half, half, u), Mathf.Lerp(y0, y1, v), z + 0.1f)); }
            Floor(0.4f, 11.6f, 13.2f, -4.4f, 8); Roof(12.8f, 18.5f, 6.2f, 2.9f, 3.2f); Floor(15.4f, 19.6f, 8.2f, -3.0f, 6); Roof(20.4f, 12.6f, 4.6f, 2.5f, 2.6f); Floor(22.8f, 25.4f, 4.2f, -2.0f, 4); Roof(26.0f, 7.4f, 3.2f, 2.8f, 2.0f);
            for (int e = -1; e <= 1; e += 2) { for (int k = 0; k < 7; k++) { float z = -5.5f - k * 2.2f, y = 1.6f - k * 0.42f; Line(new Vector3(e * 5.2f, y, z), new Vector3(e * 5.2f, y + 1.7f, z), 0.10f, red); if (k < 6) Line(new Vector3(e * 5.2f, y + 1.5f, z), new Vector3(e * 5.2f, y + 1.08f, z - 2.2f), 0.09f, gold); } }
            for (int i = 0; i < 24; i++) { float a = Mathf.PI * i / 24, b = Mathf.PI * (i + 1) / 24; Line(new Vector3(Mathf.Cos(a) * 5.0f, 0.6f + Mathf.Sin(a) * 7.6f, -4.7f), new Vector3(Mathf.Cos(b) * 5.0f, 0.6f + Mathf.Sin(b) * 7.6f, -4.7f), 0.15f, gold); }
            bits = L.ToArray(); return m.Build("Mirage", true);
        }
    }
}
