using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 沈んだ機亀の場面の仕掛け。外の弁 2 つ（1 つは網にからまれて蒼、1 つは岩に埋もれて紅）を開けると、前のとびらが開く。
    /// 中へ入れるのは 1 人だけ。中の芯を止めると、入口がくずれて、2 人は離ればなれ。もう 1 人が、上のひびから助けに行く
    /// </summary>
    public sealed class WreckPlay
    {
        public enum Step { Outside, Open, Inside, Split, Lid, Together, Out }
        sealed class Valve { public Vector3 p, up; public Transform wheel; public Fx.Light lamp; public bool open; public float turn; }
        public Step step { get; private set; } public readonly Wreck body; readonly World world; readonly Stage stage; readonly Level L; readonly Valve[] valve = new Valve[2]; readonly Transform debris; float spin = 160, open, leak, core; public readonly Vector3 center;
        public Vector3 Front { get { return body.World(Wreck.On(Wreck.FRONT)); } } public Vector3 FrontOut { get { return Out(Wreck.FRONT, 3.6f); } } public Vector3 Top { get { return body.World(Wreck.On(Wreck.TOP)); } } public Vector3 TopOut { get { return Out(Wreck.TOP, 3.4f); } } public Vector3 Rear { get { return body.World(Wreck.On(Wreck.REAR)); } } public Vector3 Core { get { return body.World(new Vector3(1.0f, 2.7f, 4.5f)); } } /** うしろの出口の、外向き */ public Vector3 RearUp { get { return body.root.rotation * Wreck.Up(Wreck.REAR); } }
        /// <summary>とじこめられた人がいる場所：足もとの床・床から 1 m・その人の正面（カメラの来る側。あけてある）</summary>
        public readonly Vector3 floor; public Vector3 Cell { get { return floor + Vector3.up; } } public Vector3 CellFace { get { return body.root.rotation * Vector3.left; } }
        /// <summary>入口がふさがるのを、ふり返って見あげる人の場所（芯と入口の間）</summary>
        public Vector3 Witness { get { return body.World(new Vector3(-1.9f, 2.7f, 0.9f)); } }
        public event System.Action<Step> Moved; /** 外の弁が 1 つ開いた（開いた数） */ public event System.Action<int> Turned; public int Valves { get; private set; }
        Vector3 Out(Vector2 q, float m) { return body.World(Wreck.On(q) + Wreck.Up(q) * m); }
        public Vector3 ValveAt(int i) { return valve[i].p; }

        public WreckPlay(Stage s, Level level)
        {
            stage = s; L = level; world = L.world; center = L.wreckAt; body = new Wreck(s.root, center, Level.WRECK_YAW); world.Open(L.doorFront, false); world.Open(L.doorTop, false); world.Open(L.doorRear, false); floor = body.World(new Vector3(-2.4f, 1, 0)); for (int i = 0; i < 60 && world.Dist(floor) > 0.02f; i++) floor.y -= Mathf.Max(0.02f, world.Dist(floor) * 0.8f); var wheel = Wheel(); var red = Prop.Clear(Prop.Mat(Color.white, 0.9f, null, false, 0.35f, 0.8f));
            for (int i = 0; i < 2; i++) { var q = i == 0 ? new Vector2(-9.2f, 1.4f) : new Vector2(4.8f, -7.4f); Vector3 p = body.World(Wreck.On(q)), u = body.root.rotation * Wreck.Up(q); var v = valve[i] = new Valve { p = p + u * 0.55f, up = u }; v.wheel = Prop.Make("Valve " + i, wheel, red, body.root, body.root.InverseTransformPoint(v.p), Quaternion.FromToRotation(Vector3.up, Wreck.Up(q))); }
            debris = Prop.Make("Debris", Beams(), Prop.Clear(Prop.Mat(new Color(0.46f, 0.47f, 0.58f), 0, null, false, 0.1f, 0.35f)), body.root, body.root.InverseTransformPoint(Cell), Quaternion.Euler(0, 90, 0)); debris.gameObject.SetActive(false);
            s.nest = center + Vector3.up * (Wreck.H + 3.6f); { float at = L.route.Nearest(center); s.nestFrom = at - 24; s.nestTo = at + 26; }
            s.Untied += n => { if (n.tag == 100) Turn(0); else if (n.tag == 101) Lid(); }; s.Broke += o => { if (o.tag == 100) Turn(1); else if (o.tag == 101) Lid(); };
        }
        /// <summary>弁をふさいでいる網と岩を置く</summary>
        public void Arm() { stage.Tangle(valve[0].p + valve[0].up * 0.1f, 1.45f, null, 100); stage.Pile(valve[1].p + valve[1].up * 0.35f, 1.55f, null, 100); }
        void Go(Step k) { step = k; Moved?.Invoke(k); }
        void Turn(int i) { if (valve[i].open) return; valve[i].open = true; Valves++; if (Fx.I != null) { Fx.I.Bubbles(valve[i].p, 24, 0.5f, valve[i].up * 2, 0.08f); Fx.I.Flash(valve[i].p, new Color(0.6f, 1.2f, 1.1f), 2, 0.5f); } Turned?.Invoke(Valves); if (Valves >= 2) { world.Open(L.doorFront, true); Go(Step.Open); } }

        /// <summary>中の芯：紅は体当たり、蒼は押しつづけて止める。そばにいれば part（0〜1）を返す。遠ければ −1</summary>
        public float Stop(float dt, Vector3 p, int lead, bool hold, bool dash)
        {
            if (step != Step.Inside && step != Step.Open) return -1; float d = (p - Core).magnitude; if (d > 3.4f) { core = Mathf.Max(0, core - dt / 4); return -1; } if (lead == 1) core = hold ? core + dt / 1.9f : Mathf.Max(0, core - dt / 4); else if (dash && d < 2.4f) core = 1; if (core >= 1) Collapse(); return Mathf.Clamp01(core);
        }
        void Collapse()
        {
            core = 1; fall = 0; landed = 0; world.Open(L.doorFront, false); body.shutter.gameObject.SetActive(false); debris.gameObject.SetActive(true); var fx = Fx.I; if (fx != null) { fx.Flash(Core, new Color(1.6f, 0.6f, 0.3f), 4, 0.6f); fx.Sparkle(Core, new Color(1.0f, 0.55f, 0.3f), 30, 5, 0.11f); } Go(Step.Split);
        }
        /// <summary>上の入口を、助けに行く人のわざで開くように用意する（lead = 助けに行く人）</summary>
        public void Seal(int lead) { var p = Top + body.root.rotation * Wreck.Up(Wreck.TOP) * 0.55f; if (lead == 0) stage.Pile(p, 1.75f, null, 101); else stage.Tangle(p, 1.75f, null, 101); }
        void Lid() { if (step != Step.Split) return; world.Open(L.doorTop, true); body.lid.gameObject.SetActive(false); var fx = Fx.I; if (fx != null) { fx.Bubbles(Top, 60, 1.2f, Vector3.up * 2, 0.11f); fx.Flash(Top, new Color(0.8f, 1.0f, 1.1f), 3, 0.5f); } Go(Step.Lid); }
        public void Meet() { if (step == Step.Split || step == Step.Lid) Go(Step.Together); }
        /// <summary>もう終わったあと（続きから始めたとき）</summary>
        public void Finished() { step = Step.Out; Valves = 2; foreach (var v in valve) { v.open = true; v.turn = 1; } world.Open(L.doorRear, true); body.rear.gameObject.SetActive(false); body.red = 0; spin = 0; }
        /** まだ開いていない弁（全部開いたら −1） */ public int Closed(Vector3 p) { int k = -1; for (int i = 0; i < 2; i++) if (!valve[i].open && (k < 0 || (valve[i].p - p).sqrMagnitude < (valve[k].p - p).sqrMagnitude)) k = i; return k; }
        /// <summary>うしろが、内から破れる</summary>
        public void Burst()
        {
            world.Open(L.doorRear, true); straining = false; body.strain = 1; burst = 0; body.rear.gameObject.SetActive(true); body.rear.localPosition = Wreck.On(Wreck.REAR) + Wreck.Up(Wreck.REAR) * 0.02f; var n = RearUp; for (int i = 0; i < 6; i++) { float a = (i + 0.5f) * Mathf.PI / 3; body.shard[i].localPosition = Wreck.Mid(i); body.shard[i].localRotation = Quaternion.identity; fly[i] = new Vector3(Mathf.Cos(a) * (2.4f + 1.6f * Mathx.Hash(i, 1, 3)), 7.5f + 5 * Mathx.Hash(i, 2, 3), Mathf.Sin(a) * (2.4f + 1.6f * Mathx.Hash(i, 3, 3))); }
            var fx = Fx.I; if (fx != null) { fx.Bubbles(Rear, 90, 1.6f, n * 11, 0.17f); fx.Flash(Rear, new Color(1.5f, 1.25f, 0.75f), 4.5f, 0.55f); fx.Ring(Rear, n, new Color(1.0f, 0.95f, 0.80f), 0.8f, 15, 0.5f); fx.Sparkle(Rear, new Color(1.0f, 0.86f, 0.50f), 46, 9, 0.16f); fx.Dust(Rear, new Color(0.80f, 0.76f, 0.66f, 0.22f), 6, 1.6f, 1.0f); } if (step != Step.Out) Go(Step.Out);
        }
        float strain, burst = -1, drip; bool straining; readonly Vector3[] fly = new Vector3[6]; Fx.Light gleam;
        /// <summary>うしろの板がきしみ、ひびから外の光がもれはじめる</summary>
        public void Strain() { straining = true; strain = 0; debris.gameObject.SetActive(false); }
        float fall = -1, gate, chink; int landed; Fx.Beam door, crack; Fx.Light glow, lit;
        /// <summary>前の入口からさす外の光。芯が止まると、落ちてくる板で細くなり、消える。そのあとは、上のひびから、細い光が 1 すじだけ</summary>
        void Gate(float dt)
        {
            var fx = Fx.I; if (fall >= 0) { fall += dt; body.Fall(fall); while (landed < Wreck.PLATES && fall >= Wreck.Land(landed)) { landed++; if (fx == null) continue; var n = body.fallen.up; fx.Dust(Front - n * 0.9f, new Color(0.13f, 0.17f, 0.23f, 0.6f), 2, 1.4f, 0.6f); fx.Bubbles(Front - n * 0.4f, 9, 1.3f, n * -1.6f, 0.08f); if (landed == Wreck.PLATES) fx.Dust(Cell + Vector3.up * 0.9f, new Color(0.17f, 0.21f, 0.27f, 0.6f), 9, 1.5f, 0.6f); } }
            gate = Mathx.Damp(gate, step == Step.Inside || step == Step.Split ? 1 : 0, 0.35f, dt); chink = Mathx.Damp(chink, step == Step.Split && fall > 1.2f ? 1 : 0, 0.6f, dt); if (fx == null) return;
            if (door == null)
            {
                fx.beams.Add(door = new Fx.Beam { a = Front, b = body.World(new Vector3(-2.7f, 0.2f, -2.0f)), wide = 1.5f, n = 12, c = new Color(0.60f, 1.02f, 1.05f, 0.42f) }); fx.beams.Add(crack = new Fx.Beam { a = Top, b = floor + Vector3.up * 0.2f, wide = 0.34f, n = 6, c = new Color(0.66f, 1.04f, 1.00f, 0.30f) });
                glow = fx.Lamp(Front + body.fallen.up * 3.0f, 5.0f, new Color(0.55f, 1.00f, 1.04f, 1.0f), 0, 0.05f);    /* 光っているのは外。落ちた板が、その前にかさなって隠す */ lit = fx.Lamp(Front - body.fallen.up * 0.4f, 0, new Color(0.52f, 0.98f, 1.04f, 0.60f), 0, 0.05f); lit.reach = 11;
            }
            float k = gate * (fall < 0 ? 1 : Wreck.Gap(fall)); door.k = k; lit.k = k; glow.k = Mathf.Sqrt(k) * Mathf.Sqrt(gate); crack.k = chink; body.day = gate;
        }
        float shine, ray; int rays; Fx.Light pool;
        /// <summary>上の穴があくと、外の光が、とじこめられた人の所までまっすぐさしこむ（助けに行く人の、道しるべにもなる）</summary>
        void Beam(float dt)
        {
            bool on = step == Step.Lid || step == Step.Together; shine = Mathx.Damp(shine, on ? 1 : chink * 0.35f, 0.5f, dt); var fx = Fx.I; if (fx == null) return; if (pool == null) { pool = fx.Lamp(floor + Vector3.up * 1.7f, 2.6f, new Color(0.62f, 1.08f, 1.00f, 0.14f), 0, 0.08f); pool.reach = 7.5f; } pool.k = shine; if (!on) return; ray -= dt; if (ray > 0) return; ray = 0.2f; rays++; float H(int k) { return Mathx.Hash(rays, k, 11); }
            Vector3 a = Top, b = floor + Vector3.up * 0.4f, d = (b - a).normalized, s = Vector3.Cross(d, Vector3.up).normalized, u = Vector3.Cross(s, d); fx.Add(new Fx.P { k = Fx.Kind.Streak, p = (a + b) / 2 + s * (2.0f * H(1) - 1.0f) + u * (1.6f * H(2) - 0.8f), d = d, len = (b - a).magnitude / 2 + 0.8f, r = 0.10f + 0.36f * H(3) * H(3), life = 2.6f + 1.8f * H(4), c = new Color(0.72f, 1.0f, 0.92f, 0.10f + 0.10f * H(5)) });
        }
        void Rear2(float dt, float time)
        {
            var fx = Fx.I; var n = RearUp; float H(int k, int i) { return Mathx.Hash((int)(time * 733) + i * 61, k, 7); }
            if (straining)
            {
                strain = Mathf.Min(1, strain + dt / 1.5f); body.strain = strain * strain; body.rear.localPosition = Wreck.On(Wreck.REAR) + Wreck.Up(Wreck.REAR) * (0.02f + 0.05f * strain * Mathf.Sin(time * 71)); if (fx == null) return; if (gleam == null) gleam = fx.Lamp(Rear - n * 0.5f, 0.5f, new Color(1.45f, 1.10f, 0.60f, 0.8f), 0, 0.3f); gleam.r = 0.8f + 3.0f * strain; gleam.k = strain; gleam.reach = 15; drip -= dt;
                if (drip <= 0) { drip = Mathf.Lerp(0.09f, 0.02f, strain); float a = H(1, 0) * 6.28f, r = 2.0f * H(2, 0); var p = body.rear.TransformPoint(new Vector3(Mathf.Cos(a) * r, -0.2f, Mathf.Sin(a) * r)); var d = (-n + new Vector3(H(3, 0) - 0.5f, H(4, 0) - 0.5f, H(5, 0) - 0.5f) * 0.7f).normalized; fx.Add(new Fx.P { k = Fx.Kind.Streak, p = p, v = d * 7, d = d, len = 1.2f + 1.6f * strain, r = 0.025f + 0.03f * strain, life = 0.5f, c = new Color(1.0f, 0.90f, 0.62f, 0.8f) }); fx.Bubbles(p, 1, 0.2f, d * 3, 0.08f); }
            }
            if (burst < 0) return; burst += dt; if (gleam != null) { gleam.r = 5; gleam.k = Mathf.Max(0.25f, 1.2f - burst * 0.7f); } for (int i = 0; i < 6; i++) { fly[i] *= Mathf.Exp(-0.45f * dt); body.shard[i].localPosition += fly[i] * dt; body.shard[i].Rotate(new Vector3(130 + 90 * Mathx.Hash(i, 4, 3), 60 * (i % 2 * 2 - 1), 110 * (i % 3 - 1)) * dt, Space.Self); }
            if (fx != null && burst < 1.9f)
            {
                for (int i = 0; i < 6; i++) { var p = body.World(new Vector3(-6.2f + 9 * H(1, i), 0.8f + 4.4f * H(2, i), -2.5f + 11 * H(3, i))); var d = (Rear + n * 1.5f - p).normalized; fx.Add(new Fx.P { k = Fx.Kind.Streak, p = p, v = d * 15, d = d, len = 1.6f + 1.8f * H(4, i), r = 0.018f + 0.03f * H(5, i), life = 0.5f, c = i % 3 == 0 ? new Color(1.0f, 0.86f, 0.52f, 0.8f) : new Color(0.86f, 1.0f, 1.0f, 0.7f) }); }
                for (int i = 6; i < 9; i++) { var p = Rear + n * (2 + 9 * H(1, i)) + body.root.rotation * new Vector3(5 * (H(2, i) - 0.5f), 4 * (H(3, i) - 0.5f), 0); fx.Add(new Fx.P { k = Fx.Kind.Streak, p = p, v = n * 17, d = n, len = 2.2f, r = 0.03f, life = 0.45f, c = new Color(1.0f, 0.95f, 0.80f, 0.7f) }); } fx.Bubbles(Rear + n * 0.5f, 5, 1.3f, n * 17, 0.16f); fx.Bubbles(body.World(new Vector3(-2.4f, 2.6f, 2.0f)), 2, 2.2f, n * 13, 0.10f);
            }
            if (burst > 5) { burst = -1; body.rear.gameObject.SetActive(false); if (gleam != null) gleam.k = 0; }
        }

        public void Tick(float dt, float time, Vector3 swimmer)
        {
            if ((swimmer - center).sqrMagnitude > 90 * 90) return; bool dead = step >= Step.Split; body.red = Mathx.Damp(body.red, dead ? 0.0f : 1, dead ? 0.7f : 0.3f, dt); spin = Mathx.Damp(spin, dead ? 0 : 160, 0.8f, dt); body.Tick(time, dt, spin); Rear2(dt, time); Gate(dt); Beam(dt); var fx = Fx.I;
            foreach (var v in valve) { if (v.lamp == null && fx != null) v.lamp = fx.Lamp(v.p, 1.3f, Color.white, 1, 0.2f); if (v.open && v.turn < 1) { v.turn = Mathf.Min(1, v.turn + dt / 1.5f); float e = 1 - Mathf.Pow(1 - v.turn, 3), w = 1 - Mathf.Pow(1 - Mathf.Max(0, v.turn - dt / 1.5f), 3); v.wheel.Rotate(0, 900 * (e - w), 0, Space.Self); } if (v.lamp != null) { v.lamp.p = v.p + v.up * 0.3f; v.lamp.c = v.open ? new Color(0.35f, 1.1f, 0.95f, 0.7f) : new Color(1.3f, 0.34f, 0.18f, 0.8f); v.lamp.reach = 5; v.lamp.k = dead ? 0.3f : 0.75f + 0.25f * Mathf.Sin(time * 3); } }
            if (step >= Step.Open && open < 1 && body.shutter.gameObject.activeSelf) { open = Mathf.Min(1, open + dt / 1.6f); float e = open * open * (3 - 2 * open); var u = Wreck.Up(Wreck.FRONT); body.shutter.localPosition = Wreck.On(Wreck.FRONT) + u * (-0.15f - 0.5f * e) + Vector3.Cross(u, Vector3.forward).normalized * (4.2f * e); }
            // 上のひびから、中の空気がもれている（助けに行く道しるべ）
            if (step == Step.Split && fx != null) { leak -= dt; if (leak <= 0) { leak = 0.16f; fx.Bubbles(Top, 4, 0.7f, Vector3.up * 2.4f, 0.09f); } }
            // 芯が、海の水を吸いこむ筋
            if (!dead && fx != null) { leak -= dt; if (leak <= 0) { leak = 0.10f; var h = new Vector3(Mathx.Hash((int)(time * 311), 1, 5) - 0.5f, Mathx.Hash((int)(time * 311), 2, 5) - 0.2f, -Mathx.Hash((int)(time * 311), 3, 5)); var p = Core + body.root.rotation * (h * 6); var d = (Core - p).normalized; fx.Add(new Fx.P { k = Fx.Kind.Streak, p = p, v = d * 5, d = d, len = 0.9f, r = 0.02f, life = 0.7f, c = new Color(1.0f, 0.62f, 0.5f, 0.5f) }); } }
            if (step == Step.Open && Inside(swimmer)) Go(Step.Inside);
        }
        /// <summary>回りつづける芯（太い筒）に、体がめりこまないようにする</summary>
        public void Block(ref Vector3 p, float r, ref Vector3 vel)
        {
            const float R = 1.95f, HALF = 0.95f; var q = body.root.InverseTransformPoint(p) - new Vector3(1, 2.7f, 5.25f); r += 0.25f; if (Mathf.Abs(q.z) > HALF + r) return; float side = new Vector2(q.x, q.y).magnitude, a = side - R, b = Mathf.Abs(q.z) - HALF; if (a > r) return;
            Vector3 x = side > 0.01f ? new Vector3(q.x / side, q.y / side, 0) : Vector3.right, z = new Vector3(0, 0, q.z < 0 ? -1 : 1), n; float d; if (a > 0 && b > 0) { d = new Vector2(a, b).magnitude; n = (x * a + z * b) / Mathf.Max(d, 0.01f); } else { d = Mathf.Max(a, b); n = a > b ? x : z; } if (d >= r) return;
            n = body.root.rotation * n; p += n * (r - d); float s = Vector3.Dot(vel, n); if (s < 0) vel -= n * s;
        }
        /// <summary>甲羅の中にいるか</summary>
        public bool Inside(Vector3 p) { var q = body.root.InverseTransformPoint(p); float x = q.x / (Wreck.A - 0.8f), y = q.y / (Wreck.H - 0.8f), z = q.z / (Wreck.B - 0.8f); return q.y > -0.6f && x * x + y * y + z * z < 1; }

        static Mesh Wheel()
        {
            var m = new MeshKit(); void Loop(float R, float r, float y) { m.Solid(28, 8, new Vector3(0, y, 0), (u, v) => { float a = u * Mathf.PI * 2, b = v * Mathf.PI * 2; return new Vector3(Mathf.Cos(a) * (R + r * Mathf.Cos(b)), y + r * Mathf.Sin(b), Mathf.Sin(a) * (R + r * Mathf.Cos(b))); }); }
            m.color = new Color(0.54f, 0.38f, 0.14f, 0); m.Tube(new[] { new Vector3(0, -0.9f, 0), new Vector3(0, -0.3f, 0), new Vector3(0, 0.12f, 0) }, v => 0.20f, 10); m.color = new Color(0.88f, 0.26f, 0.18f, 0); Loop(0.82f, 0.105f, 0.10f); for (int i = 0; i < 5; i++) { float a = i * Mathf.PI * 0.4f; m.Slab(new Vector3(Mathf.Cos(a) * 0.42f, 0.10f, Mathf.Sin(a) * 0.42f), new Vector3(0.40f, 0.045f, 0.07f), Quaternion.Euler(0, -a * Mathf.Rad2Deg, 0)); } m.color = new Color(1.0f, 0.86f, 0.52f, 1); m.Ball(new Vector3(0, 0.14f, 0), new Vector3(0.21f, 0.13f, 0.21f), 14, 8); return m.Build("Valve");
        }
        /// <summary>とじこめられた人のまわりに、たおれた骨組みと板</summary>
        static Mesh Beams()
        {
            // カメラの来る手前（−z）は、あけておく
            var m = new MeshKit(); for (int i = 0; i < 5; i++) { float a = Mathf.Lerp(-0.35f, Mathf.PI + 0.35f, i / 4f), R = 1.55f + 0.35f * Mathx.Hash(i, 1, 8); Wreck.Hexa(m, new Vector3(Mathf.Cos(a) * R, -0.9f + 0.7f * Mathx.Hash(i, 2, 8), Mathf.Sin(a) * R), Quaternion.Euler(0, -a * Mathf.Rad2Deg, 0) * Quaternion.Euler(0, 0, 52 + 26 * Mathx.Hash(i, 3, 8)) * Quaternion.Euler(0, 60 * Mathx.Hash(i, 4, 8), 0), 0.95f + 0.3f * Mathx.Hash(i, 5, 8), 0.10f, 3 + i % 2, i % 2 == 0 ? i : -1); }
            m.color = new Color(0.29f, 0.25f, 0.35f, 0); m.Tube(new[] { new Vector3(-2.3f, -1.5f, 0.7f), new Vector3(-1.2f, 0.9f, 1.3f), new Vector3(0.7f, 1.6f, 1.2f), new Vector3(2.2f, 0.7f, 0.4f) }, v => 0.16f, 8); m.Tube(new[] { new Vector3(1.9f, -1.4f, -0.4f), new Vector3(1.35f, 0.3f, 0.5f), new Vector3(0.4f, 1.9f, 1.7f) }, v => 0.13f, 8); m.Tube(new[] { new Vector3(-1.9f, -1.3f, -0.3f), new Vector3(-1.5f, 0.2f, 0.2f), new Vector3(-1.7f, 1.6f, 1.3f) }, v => 0.12f, 8); return m.Build("Beams");
        }
    }
}
