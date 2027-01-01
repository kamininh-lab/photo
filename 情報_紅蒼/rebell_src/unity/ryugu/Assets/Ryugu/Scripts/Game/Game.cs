using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 寄り道「竜宮の海へ」の土台。海・二人・カメ・置き物を持ち、1 コマごとに、話の進行 → 操作 → 体 → 置き物 → 息 → カメ → カメラ → 海の色 → 画面のすみの数、の順で進める。
    /// 話の順番は Director、字と音はページの側が受けもつ
    /// </summary>
    [DefaultExecutionOrder(-10)]
    public sealed class Game : MonoBehaviour
    {
        public static Game I { get; private set; }
        public Hero kurenai, aoi; public Turtle turtle; public Camera cam; public Shader toon, fish, sky, wave, mirage, jelly; public Texture2D wishes;
        // ---------- 持ち物 ----------
        [System.NonSerialized] public Duo duo; [System.NonSerialized] public Rig rig; [System.NonSerialized] public Level level; [System.NonSerialized] public Route route; [System.NonSerialized] public World world; [System.NonSerialized] public Layout layout; [System.NonSerialized] public Stage stage; [System.NonSerialized] public WreckPlay wreck; [System.NonSerialized] public TidePlay tide; [System.NonSerialized] public Palace palace; [System.NonSerialized] public Shore shore; [System.NonSerialized] public Corals corals; [System.NonSerialized] public Director director; [System.NonSerialized] public Rescue rescue; [System.NonSerialized] public Bot bot; [System.NonSerialized] public Stage.Net guideNet;
        // ---------- 話の進行（Director）が決めること ----------
        [System.NonSerialized] public bool control, breathOn, swapOn, actOn, guideOn, saving, auto; [System.NonSerialized] public int autoChoice;
        /// <summary>操作の代わりに、泳がせる向き（0 = なし）</summary>
        [System.NonSerialized] public Vector3 drive;
        /// <summary>いま行ってほしい所（なければ、道の先）</summary>
        [System.NonSerialized] public Vector3? goal; /** 見ていてほしい物の場所（自動の遊び手が、着いたあと目で追う） */ [System.NonSerialized] public Vector3? show;
        /// <summary>ここ（道の何 m）より先へは、まだ行けない</summary>
        [System.NonSerialized] public float limit = 1e9f;
        /// <summary>水面へ上がっていく割合（光が増える）</summary>
        [System.NonSerialized] public float rise;
        /// <summary>箱（0 まだ, 1 あけた, 2 おいていった）</summary>
        [System.NonSerialized] public int box;
        // ---------- いまの様子 ----------
        /// <summary>道の、はじめから何 m の所にいるか</summary>
        public float At { get; set; } public int Scene { get; private set; } public Stage.Near near { get; private set; } public float part { get; private set; } public float corePart { get; private set; } = -1; public int strokes { get; private set; } public int swaps { get; private set; } public float sea { get { return Sea.I != null ? Sea.I.clock : 0; } }
        int cp, perfects0, saved0, best0; float seconds, time, lamps, dashWait, listenWait, bt = 1, bl = 1, bf; Vector3 safe, bp, glideTo, glideDir; Quaternion bq = Quaternion.identity; bool glide; School[] shoal = new School[0]; Transform swarm; Material swarmMat; Stage.Net at; readonly float[] hud = new float[24]; readonly List<Thread> threads = new List<Thread>(); sealed class Thread { public Vector3 a, b; public float t, len; }
        int Perfects { get { return perfects0 + duo.pair.Perfects; } } int Saved { get { return saved0 + rescue.Total; } } int Best { get { return Mathf.Max(best0, tide.rings.Best); } }

        void Awake() { I = this; }
        void OnEnable() { I = this; Web.Heard += Heard; }
        void OnDisable() { Web.Heard -= Heard; if (I == this) I = null; }
        void Start() { Prop.toon = toon; Shapes.wishes = wishes; level = SeaWorld.I.Level; route = level.route; world = level.world; layout = new Layout(level); rig = new Rig(cam); director = new Director(this); Build(); Arrange(0); director.Idle(); Web.Send("ready"); }
        void OnDestroy() { if (shore != null) shore.Show(false); if (palace != null) palace.Kill(); Prop.Clear(); Time.timeScale = 1; }

        // ---------- 組み立て ----------
        void Build()
        {
            if (shore != null) { shore.Show(false); shore.Kill(); } if (stage != null) stage.Clear(); if (palace != null) palace.Kill(); if (tide != null) tide.Clear(); if (corals != null) corals.Kill(); if (Fx.I != null) { Fx.I.ground = level.GroundAt; Fx.I.lights.Clear(); Fx.I.hoops.Clear(); Fx.I.beams.Clear(); Fx.I.Clear(); } threads.Clear();
            shore = new Shore(transform, sky, wave); stage = new Stage(level, transform); wreck = new WreckPlay(stage, level); tide = new TidePlay(route, world); palace = new Palace(level, transform, mirage); rescue = new Rescue(); duo = new Duo(kurenai, aoi, new Guide(turtle)); duo.block = (ref Vector3 p, float r, ref Vector3 v) => { stage.Block(ref p, r, ref v); wreck.Block(ref p, r, ref v); }; corals = new Corals(level, stage.root); foreach (var q in layout.shells) corals.Keep(q.p, 1.1f); foreach (var q in layout.traps) corals.Keep(q.p, q.r + 1.3f); foreach (var q in level.pockets) corals.Keep(q.p, 3.4f); corals.Keep(level.caveMouth, 2.6f); corals.Keep(level.wreckAt + Wreck.On(Wreck.REAR) + Wreck.Up(Wreck.REAR) * 4, 8);
            goal = show = null; limit = 1e9f; At = 0; Scene = 0; safe = Vector3.zero; rise = lamps = 0; drive = Vector3.zero; saving = false; glide = false; near = Stage.Near.None; part = 0; corePart = -1; bt = 1; at = null;
            stage.Got += w => Web.Send("got", Web.N("id", w.id) + Web.N("n", stage.Shells)); stage.Freed += f => Web.Send("free", Web.N("id", f.id) + Web.S("k", f.kind.ToString()) + Web.N("n", stage.Friends)); stage.Broke += o => { rig.Shake(0.5f); Cue("break"); }; stage.Untied += n => Cue("untied"); stage.Reached += Air; duo.Stroked += Stroked; duo.Swapping += Swapped;
            tide.Passed += (i, r) => { if (r == Pass.Good) duo.swim[duo.Lead].Push(1.6f); Web.Send("ring", Web.N("k", (int)r) + Web.N("n", tide.rings.Chain) + Web.N("i", i)); }; palace.Lit += n => Web.Send("lit", Web.N("n", n)); wreck.Turned += n => { Cue("valve"); rig.Shake(0.25f); };
            stage.flow.Add(Way(158, 206), 3.8f, 4.2f); stage.flow.Add(Way(241, 221), 5.2f, 4.4f, 6.4f, 0.52f);
            shoal = new[] { Shoal(620, 3, 0.26f, 8.2f, 3.4f, 1.6f, 2.6f, new Color(0.20f, 0.42f, 0.60f), new Color(0.90f, 0.96f, 0.98f), new Color(0.98f, 0.84f, 0.36f)), Shoal(420, 5, 0.40f, 7.4f, -4.2f, -0.4f, 2.4f, new Color(0.86f, 0.50f, 0.24f), new Color(1.0f, 0.86f, 0.56f), new Color(1.0f, 0.96f, 0.84f)), Shoal(420, 8, 0.22f, 9.2f, 0.6f, 3.6f, 2.2f, new Color(0.16f, 0.30f, 0.56f), new Color(0.72f, 0.90f, 1.0f), new Color(0.40f, 0.72f, 1.0f)) }; foreach (var s in shoal) s.Show(false);
            Prop.Kill(swarmMat); swarm = Jelly.Swarm(level, level.fall + 16, tide.To + 12, 130, stage.root, jelly, out swarmMat); swarm.gameObject.SetActive(false);
        }
        Vector3[] Way(float a, float b) { int n = Mathf.CeilToInt(Mathf.Abs(b - a) / 3) + 1; var p = new Vector3[n]; for (int i = 0; i < n; i++) p[i] = route.At(Mathf.Lerp(a, b, i / (n - 1f))); return p; }
        /// <summary>大潮で、いっしょに流れる魚の川（side・up = 道からのずれ, wide = 広がり）</summary>
        School Shoal(int n, int seed, float size, float speed, float side, float up, float wide, Color back, Color flank, Color band)
        {
            var sp = route.Span(3); var p = new List<Vector4>(); for (float s = sp.x - 16; s < sp.y + 26; s += 13) { var o = route.At(s); var d = route.Dir(s); var x = Vector3.Cross(Vector3.up, d).normalized; float k = side + 1.2f * Mathf.Sin(s * 0.045f + seed), u = up + 0.9f * Mathf.Sin(s * 0.06f + seed * 2); var q = o + x * k + Vector3.up * u; var z = Vector3.zero; world.Push(ref q, 1.4f, ref z); p.Add(new Vector4(q.x, q.y, q.z, wide)); }
            var g = new GameObject("Shoal " + seed) { hideFlags = HideFlags.DontSave }; g.SetActive(false); g.transform.SetParent(stage.root, false); var f = g.AddComponent<School>(); f.shader = fish; f.count = n; f.seed = seed; f.size = size; f.speed = speed; f.back = back; f.side = flank; f.band = band; f.points = p.ToArray(); g.SetActive(true); return f;
        }
        /// <summary>ひろった物・助けた生き物（続きのとき）をのぞいて、置き物をならべる</summary>
        void Arrange(int from)
        {
            foreach (var q in layout.shells) if (!stage.found.Contains(q.id)) stage.Shell(q.id, q.p); foreach (var t in layout.traps) { var f = new Friend(t.id, t.kind, t.home, stage.root, toon, fish); stage.friends.Add(f); if (stage.saved.Contains(t.id)) f.Gone(); else if (t.net) stage.Tangle(t.p, t.r, f); else stage.Pile(t.p, t.r, f); }
            guideNet = null; var d = route.Dir(route.Nearest(layout.guide)); duo.turtle.Put(layout.guide, (d + Vector3.Cross(Vector3.up, d) * 0.7f).normalized); if (from < 1) guideNet = stage.Tangle(layout.guide, Layout.GUIDE_R, null, 1); if (from > 5) wreck.Finished();
        }

        /// <summary>n 番目の続きの場所から始める（s = それまでの記録）</summary>
        public void Go(int n, string s)
        {
            Time.timeScale = 1; Build(); cp = 0; seconds = 0; perfects0 = saved0 = best0 = box = 0; strokes = swaps = 0; var a = (s ?? "").Split(','); int V(int i) { return i < a.Length && int.TryParse(a[i], out int v) ? v : 0; }
            if (a.Length > 5) { for (int i = 0; i < 24; i++) if ((V(0) >> i & 1) != 0) stage.found.Add(i); for (int i = 0; i < 8; i++) if ((V(1) >> i & 1) != 0) stage.saved.Add(i); perfects0 = V(2); saved0 = V(3); best0 = V(4); seconds = V(5); }
            Arrange(n); cp = n; if (n > 0) { shore.Show(false); float at = n == 1 ? route.Nearest(layout.guide) + 1 : n == 2 ? route.Span(1).x - 6 : n == 3 ? level.pockets[0].s : n == 4 ? level.pockets[1].s : n == 5 ? 289 : n == 6 ? tide.From - 10 : route.Span(4).x - 8; Place(at); Work(); } director.Begin(n);
        }
        /// <summary>道の s m の所に、二人とカメを置く</summary>
        public void Place(float s) { At = s; var p = route.At(s); var d = route.Dir(s); duo.held = false; duo.rest = Duo.Rest.Turtle; duo.turtle.mode = Guide.Mode.Lead; duo.turtle.Put(p + d * 3.6f + Vector3.Cross(Vector3.up, d).normalized * 2.2f, d); duo.Put(p, d); Face(d); safe = p; }
        void Face(Vector3 d) { rig.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; rig.pitch = Mathf.Clamp(-Mathf.Asin(Mathf.Clamp(d.normalized.y, -1, 1)) * Mathf.Rad2Deg, -30, 40); rig.Snap(); }
        /// <summary>まわりの岩を、いますぐ全部作る（場面が飛んだとき）</summary>
        public void Work() { SeaWorld.I.Work(duo.Pos, 1e9f); corals.Tick(0, route.Nearest(duo.Pos), 0, 1e9f); }
        string State() { int a = 0, b = 0; foreach (int i in stage.found) a |= 1 << i; foreach (int i in stage.saved) b |= 1 << i; return a + "," + b + "," + Perfects + "," + Saved + "," + Best + "," + Mathf.RoundToInt(seconds); }

        // ---------- Director が使う道具 ----------
        public void Save(int n) { if (n < cp) return; cp = n; if (!shore.On) safe = duo.Pos; rescue.Reached(n); Web.Send("save", Web.N("cp", n) + Web.S("s", State())); }
        public void Cue(string k) { Web.Send("sound", Web.S("k", k)); }
        public void Got(int id) { if (!stage.found.Contains(id)) stage.found.Add(id); Web.Send("got", Web.N("id", id) + Web.N("n", stage.Shells)); }
        public void Above(bool on) { shore.Show(on); stage.root.gameObject.SetActive(!on); palace.root.gameObject.SetActive(!on); if (Fx.I != null) Fx.I.Clear(); }
        /// <summary>カメラを、いまの所から sec 秒かけて、つぎの見え方へうつす</summary>
        public void Blend(float sec) { if (sec <= 0) { bt = 1; return; } bp = cam.transform.position; bq = cam.transform.rotation; bf = cam.fieldOfView; bt = 0; bl = sec; }
        /// <summary>二人がならべるくらい、岩からはなれた所</summary>
        public Vector3 Open(Vector3 p) { var z = Vector3.zero; for (int i = 0; i < 4; i++) world.Push(ref p, 1.5f, ref z); return p; }
        /// <summary>カメを、しずかに p へよせる（guideOn = false のあいだ）</summary>
        public void Rider(Vector3 p, Vector3 dir) { glide = true; glideTo = p; glideDir = dir.normalized; }
        /// <summary>よせるのをやめる。このあと Guide.Put で道を行かせるときに呼ぶ（呼ばないと、毎コマ、前の場所へ引きもどされ、その勢いが残る）</summary>
        public void Let() { glide = false; duo.turtle.vel = Vector3.zero; }
        /// <summary>助けた生き物たち：大潮でならんで泳ぐ／竜宮で輪になる</summary>
        public void Friends(bool run) { int k = 0; foreach (var f in stage.friends) { if (!stage.saved.Contains(f.id)) continue; if (run) { float s = At > tide.From - 14 ? At : tide.From - 10; var d = route.Dir(s + 6); f.Join(Open(route.At(s + 3 + 2.2f * k) + Vector3.Cross(Vector3.up, d).normalized * ((k & 1) == 0 ? 3.4f : -3.4f))); } else f.Circle(palace.hall + Vector3.up * 9.5f, 11f); k++; } }
        public void Finish()
        {
            var r = new Score { shells = stage.Shells, friends = stage.Friends, perfects = Perfects, chain = Best, saved = Saved, seconds = seconds }; Web.Send("result", Web.S("rank", r.Rank.ToString()) + Web.N("points", r.Points) + Web.N("shells", r.shells) + Web.N("friends", r.friends) + Web.N("perfects", r.perfects) + Web.N("chain", r.chain) + Web.N("saved", r.saved) + Web.N("seconds", Mathf.Round(r.seconds)) + Web.N("box", box) + Web.S("s", State())); director.Idle();
        }
        /// <summary>息が切れて、カメがはこんでくれた所から、また泳ぐ</summary>
        public void Back()
        {
            var d = duo; bool alone = d.rest == Duo.Rest.Parked; if (!alone && cp < 5 && At - 15 > route.Nearest(safe) + 4) safe = Open(route.At(At - 15)); Vector3 p = alone ? Open(d.turtle.pos + Vector3.up * 0.4f - route.Dir(At) * 1.6f) : safe; float s = route.Nearest(p); if (!alone) At = s; var dir = alone && goal.HasValue ? (goal.Value - p).normalized : route.Dir(s); d.anim[d.Lead].Free(); if (!alone) { d.turtle.Put(Open(p + dir * 2.6f + Vector3.Cross(Vector3.up, dir).normalized * 2.0f), dir); d.pair.Of(d.Rider).Fill(1); } d.pair.Of(d.Lead).Fill(1); d.Put(p, dir); Face(dir); Work();
        }

        // ---------- できごと ----------
        void Air(Stage.Air a) { int i = stage.airs.IndexOf(a); Web.Send("air", Web.N("i", i)); if (i >= 0 && i < 2) Save(3 + i); safe = a.p - Vector3.up * 0.75f; if (Fx.I != null) { Fx.I.Ring(a.p, Vector3.up, new Color(0.8f, 1.0f, 1.0f), 0.6f, 3.5f, 0.8f); Fx.I.Sparkle(a.p - Vector3.up * 0.4f, new Color(0.9f, 1.0f, 1.0f), 24, 2.4f, 0.10f); } }
        void Stroked(Timing t)
        {
            int w = duo.Lead; Web.Send("stroke", Web.N("k", (int)t) + Web.N("who", w) + Web.N("n", duo.stroke[w].Flow)); var fx = Fx.I; if (fx == null) return; var h = duo.hero[w]; var v = duo.Vel * 0.25f; fx.Bubbles(h.Hand(true), 4, 0.08f, v, 0.045f); fx.Bubbles(h.Hand(false), 4, 0.08f, v, 0.045f); if (t != Timing.Perfect) return;
            var c = w == 0 ? new Color(1.0f, 0.56f, 0.70f) : new Color(0.56f, 0.86f, 1.0f); fx.Ring(duo.Pos - duo.swim[w].dir * 0.4f, duo.swim[w].dir, c, 0.45f, 3.4f, 0.42f); fx.Sparkle(duo.Pos - duo.swim[w].dir * 0.5f, c, 8 + 2 * duo.stroke[w].Flow, 1.6f, 0.08f); fx.Bubbles(duo.Pos - duo.swim[w].dir * 0.8f, 10, 0.25f, v, 0.06f);
        }
        void Swapped(Swapped r)
        {
            Web.Send("swap", Web.N("k", (int)r) + Web.N("who", duo.Lead)); if (r == Ryugu.Swapped.TooFar) return; swaps++; var fx = Fx.I; if (fx == null) return; fx.Bubbles(duo.Pos, 22, 0.5f, duo.Vel * 0.3f, 0.08f); if (r != Ryugu.Swapped.Perfect) return;
            fx.Ring(duo.Pos, rig.Aim, new Color(1.0f, 0.42f, 0.62f), 0.5f, 6.5f, 0.6f); fx.Ring(duo.Pos, rig.Aim, new Color(0.40f, 0.82f, 1.0f), 0.3f, 5.0f, 0.7f); fx.Sparkle(duo.Pos, new Color(1, 0.62f, 0.76f), 20, 4, 0.12f); fx.Sparkle(duo.Pos, new Color(0.6f, 0.9f, 1.0f), 20, 4, 0.12f); fx.Flash(duo.Pos, new Color(0.9f, 0.9f, 1.1f, 0.7f), 1.6f, 0.35f);
        }

        void Heard(Order o)
        {
            if (o.c == "start") Go(o.n, o.s); else if (o.c == "idle") { Time.timeScale = 1; Build(); Arrange(0); director.Idle(); } else if (o.c == "pause") Time.timeScale = o.n > 0 ? 0 : 1; else if (o.c == "auto") { auto = o.n == 1 || o.n == 2; autoChoice = (int)o.w; bot = (o.n & 1) != 0 ? new Bot(this) { skill = o.v, want = o.who == "aoi" ? 1 : o.who == "kurenai" ? 0 : -1 } : null; }
            else if (o.c == "at") { Place(o.v); Work(); } else if (o.c == "beat") tide.Sync(o.v); else director.Heard(o);
        }

        // ---------- 1 コマ ----------
        void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, 0.05f); if (dt <= 0 || duo == null) return; time += dt; if (Fx.I != null) Fx.I.eye = cam.transform; var c = bot != null && control ? bot.Drive(dt) : Web.Poll(dt); director.Step(dt); bool on = control && !saving && !shore.On; if (!on) { c.stick = Vector2.zero; c.hold = c.hit = 0; if (director.Cut) c.look = Vector2.zero; } else seconds += dt;
            if (!shore.On) Under(dt, c, on);
            View(dt, c, on); Clear(dt); Mood(dt); if (Web.I != null) { Web.I.Face(0, kurenai, kurenai.FaceName, dt); Web.I.Face(1, aoi, aoi.FaceName, dt); } Hud(on);
        }

        void Under(float dt, Controls c, bool on)
        {
            var d = duo; int L = d.Lead; var was = d.Pos; var wish = drive; dashWait -= dt; listenWait -= dt; bool act = on && actOn, hold = act && c.Hold(Key.Act), pull = on && c.Hit(Key.Stroke); if (pull) strokes++;
            if (on) { wish = rig.Aim * c.stick.y + rig.Right * c.stick.x; if (c.Hold(Key.Up)) wish += Vector3.up; if (c.Hold(Key.Down)) wish += Vector3.down; if (wish.sqrMagnitude > 1) wish.Normalize(); if (pull && wish.sqrMagnitude < 0.01f) wish = rig.Aim * 0.12f; }
            if (on && c.Hit(Key.Swap)) { if (swapOn) d.Swap(); else Cue("no"); L = d.Lead; }
            // わざ：蒼は網のそばで押しつづけて「ほどく」、はなれた所では「耳をすます」。紅は「くだく」
            bool work = L == 1 && hold && (near == Stage.Near.Net || near == Stage.Near.Valve); if (work && !d.held) { wish *= 0.05f; d.anim[1].Act("pinch", 0.2f, 1, 0.12f, true); if (at != null) d.swim[1].dir = Swim.Toward(d.swim[1].dir, (at.p - d.Pos).normalized, 4 * dt); }
            if (act && c.Hit(Key.Act)) { if (L == 0) { if (dashWait <= 0 && d.Dash(Aimed(wish))) { dashWait = 0.85f; Cue("dash"); if (Fx.I != null) { Fx.I.Bubbles(d.Pos, 26, 0.4f, -d.swim[0].dir * 2, 0.09f); Fx.I.Ring(d.Pos, d.swim[0].dir, new Color(1.0f, 0.46f, 0.52f), 0.4f, 6, 0.35f); } } } else if (near != Stage.Near.Net && near != Stage.Near.Valve && listenWait <= 0) Listen(); }
            if (!d.held) { var water = stage.flow.At(d.Pos, time) + tide.Water(d.Pos, At) + Fence(d.Pos, At); d.Step(dt, wish, pull, water, world); tide.Carry(dt, At, Vector3.Dot(d.Vel - water, route.Dir(At))); }
            float q; stage.see = !director.Cut; stage.eye = cam.transform.position; stage.guide = d.turtle.pos; near = stage.Tick(dt, d.Pos, d.Vel, L, hold, d.Dashing > 0, out q, out at); part = q; if (!on) near = Stage.Near.None; wreck.Tick(dt, time, d.held ? d.hero[L].transform.position : d.Pos); corePart = on ? wreck.Stop(dt, d.Pos, L, hold, d.Dashing > 0) : -1; if (corePart >= 0 && near == Stage.Near.None) { near = Stage.Near.Valve; part = corePart; }
            tide.Tick(dt, was, d.Pos, L); palace.Tick(dt, time); if (!d.held) At = route.Nearest(d.Pos, At); Scene = route.Scene(At); Breathe(dt, on); Turtle(dt); Threads(dt);
            var fx = Fx.I; if (fx != null)
            {
                var eye = cam.transform.position + cam.transform.forward * 6; fx.Streaks(stage.flow, eye, time, dt, new Color(0.80f, 0.98f, 1.0f, 0.75f)); if (tide.speed > 1) Rush(dt, eye);
                if (d.Dashing > 0) fx.Bubbles(d.Pos - d.swim[0].dir * 0.5f, 2, 0.25f, Vector3.zero, 0.07f); else if (!d.held && Mathx.Hash((int)(time * 60), L, 4) < dt * (0.5f + d.Vel.magnitude * 0.5f)) fx.Bubbles(d.hero[L].HeadPos, 2, 0.06f, d.Vel * 0.3f, 0.035f);
            }
            bool far = At > route.Span(3).x - 40 && At < route.Span(4).x + 24 && tide.speed > 0; foreach (var s in shoal) s.Show(far); bool glow = At > level.fall - 70 && At < route.Span(4).x + 40; if (swarm.gameObject.activeSelf != glow) swarm.gameObject.SetActive(glow); if (SeaWorld.I.rocks != null) SeaWorld.I.rocks.at = At; corals.Tick(dt, At, Mathf.Clamp01(tide.speed / 8), corals.budget);
        }
        /// <summary>くだく向き。近くに、くだける岩や芯があれば、そこへまっすぐ</summary>
        Vector3 Aimed(Vector3 wish) { var v = wish.sqrMagnitude > 0.01f ? wish.normalized : rig.Aim; Vector3 p = duo.Pos, best = v; float most = 0.35f; void Try(Vector3 t, float reach) { var e = t - p; float l = e.magnitude; if (l > reach || l < 0.1f) return; float k = Vector3.Dot(e / l, v); if (k > most) { most = k; best = e / l; } } foreach (var o in stage.rocks) if (!o.broken) Try(o.p, o.r + 5); if (wreck.step == WreckPlay.Step.Inside) Try(wreck.Core, 7); return best; }
        void Listen()
        {
            listenWait = 2.6f; var r = stage.Listen(duo.Pos); duo.anim[1].Act("listen", 0.25f, 1, 1.5f, true); int n = 0; foreach (var w in r) { if (n++ >= 6) break; threads.Add(new Thread { a = duo.Pos + Vector3.up * 0.3f, b = w.p, t = -0.12f * n, len = Mathf.Max(0.4f, (w.p - duo.Pos).magnitude / 17) }); } if (Fx.I != null) for (int i = 0; i < 2; i++) Fx.I.Ring(duo.hero[1].HeadPos, Vector3.up, new Color(0.66f, 0.92f, 1.0f, 0.8f), 0.3f + 0.5f * i, 9, 0.9f); Web.Send("listen", Web.N("n", r.Count));
        }
        // 貝の声：光の糸が、貝のほうへのびていく
        void Threads(float dt) { for (int i = 0; i < threads.Count; i++) { var h = threads[i]; float was = h.t; h.t += dt / h.len; if (h.t >= 1) { threads.RemoveAt(i--); continue; } if (h.t < 0 || Fx.I == null) continue; for (int k = 0; k < 3; k++) { float u = Mathf.Lerp(Mathf.Max(0, was), h.t, k / 3f); var p = Vector3.Lerp(h.a, h.b, u) + new Vector3(Mathf.Sin(u * 9 + i), Mathf.Sin(u * 7 + i * 2) * 0.6f, Mathf.Cos(u * 8 + i)) * 0.35f * Mathf.Sin(u * Mathf.PI); Fx.I.Add(new Fx.P { k = Fx.Kind.Spark, p = p, v = Vector3.up * 0.1f, r = 0.13f, life = 0.9f, drag = 1, c = new Color(1.0f, 0.88f, 0.56f) }); } } }
        // 大潮の、流れる光の筋
        void Rush(float dt, Vector3 eye) { float deep = Deep(At); var v = route.Dir(At + 4) * tide.speed * 1.9f; float want = 110 * dt * Mathf.Clamp01(tide.speed / 6); for (int i = 0; i < want; i++) { int h = (int)(time * 997) + i * 131; var o = new Vector3(Mathx.Hash(h, 1, 6) * 2 - 1, (Mathx.Hash(h, 2, 6) * 2 - 1) * 0.7f, Mathx.Hash(h, 3, 6) * 2 - 1) * 12; Fx.I.Add(new Fx.P { k = Fx.Kind.Streak, p = eye + o - v * 0.2f, v = v, d = v.normalized, len = 1.4f + 1.4f * Mathx.Hash(h, 4, 6), r = 0.014f + 0.018f * Mathx.Hash(h, 5, 6), life = 0.6f, c = Color.Lerp(new Color(1.0f, 0.92f, 0.70f, 0.50f), i % 5 == 0 ? new Color(1.0f, 0.56f, 0.88f, 0.50f) : new Color(0.50f, 0.90f, 1.0f, 0.50f), deep) }); }
            // 藍色の深み：体がふれた水が、青く光って、うしろへ流れていく
            if (deep > 0.2f) { var w = route.Dir(At) * tide.speed; for (int k = 0; k < 2; k++) { var b = k == 0 ? duo.Pos : duo.turtle.pos; float m = (k == 0 ? 46 : 26) * dt * deep; int n = (int)m + (Mathx.Hash((int)(time * 991), k, 5) < m - (int)m ? 1 : 0); for (int i = 0; i < n; i++) { int h = (int)(time * 983) + i * 57 + k * 7; var o = new Vector3(Mathx.Hash(h, 1, 8) - 0.5f, Mathx.Hash(h, 2, 8) - 0.5f, Mathx.Hash(h, 3, 8) - 0.5f) * (k == 0 ? 1.1f : 1.7f); Fx.I.Add(new Fx.P { k = Fx.Kind.Spark, p = b + o, v = w * 0.72f + o * 0.6f, r = 0.045f + 0.075f * Mathx.Hash(h, 4, 8), life = 0.7f + 0.8f * Mathx.Hash(h, 5, 8), drag = 0.35f, c = new Color(0.30f, 0.92f, 1.0f, 0.95f) }); } } }
            // 海の滝：白い泡の幕
            float f = Mathx.Step(level.fall - 36, level.fall - 22, At) * (1 - Mathx.Step(level.fall + 14, level.fall + 34, At)); if (f > 0.05f) { var w = route.Dir(At + 5) * tide.speed; Fx.I.Bubbles(eye + route.Dir(At) * 3, Mathf.CeilToInt(5 * f), 4.2f, w * 0.9f, 0.16f); if (Mathx.Hash((int)(time * 60), 9, 5) < 0.4f * f) Fx.I.Dust(eye + route.Dir(At) * 5, new Color(0.80f, 0.94f, 1.0f, 0.20f), 1, 4.5f, 1.7f); }
        }

        /// <summary>海のはしと、まだ行けない所。やわらかく押しもどす</summary>
        Vector3 Fence(Vector3 p, float s)
        {
            var d = route.Dir(s); var off = p - route.At(s); off -= d * Vector3.Dot(off, d); float side = Scene == 0 ? 29 : Scene == 1 ? route.Radius(s) + 22 : Scene == 2 ? 27 : Scene == 3 ? route.Radius(s) + 5 : 23, up = Scene == 0 ? 99 : Scene == 1 ? 16 : Scene == 2 ? 18 : Scene == 3 ? 12 : 21; var flat = new Vector3(off.x, 0, off.z); float l = flat.magnitude; var v = Vector3.zero;
            if (Scene == 4) { var h = p - palace.hall; h.y = 0; float r = h.magnitude; bool door = p.z > palace.gate.z - 8 && Mathf.Abs(p.x - palace.gate.x) < 5; if (r > side && !door && p.z > palace.hall.z - 10) v -= h / r * Mathf.Min(8, (r - side) * 2.2f); if (p.z > palace.gate.z + 3) v.z -= Mathf.Min(9, (p.z - palace.gate.z - 3) * 1.6f); } else if (l > side) v -= flat / l * Mathf.Min(8, (l - side) * 2.2f);
            if (off.y > up) v.y -= Mathf.Min(6, (off.y - up) * 2); float back = Vector3.Dot(p - route.At(0), route.Dir(0)); if (back < -5) v += route.Dir(0) * Mathf.Min(6, (-5 - back) * 2); if (s > limit) v -= d * Mathf.Min(9, (s - limit) * 2.4f); return v;
        }

        void Breathe(float dt, bool on)
        {
            var d = duo; if (!on || !breathOn) return; var a = d.pair.Of(d.Lead); var b = d.pair.Of(d.Rider); a.ease = b.ease = rescue.Ease; bool close = (d.Pos - d.turtle.pos).magnitude < 2.6f;
            if (d.rest == Duo.Rest.Parked) { if (close) a.Rest(dt * 3); else a.Swim(dt); if (b.Level > 0.05f) b.Swim(dt * 0.55f); } else { d.pair.Tick(dt, true); if (d.turtle.mode == Guide.Mode.Come && close && a.Level < 0.35f) a.Rest(dt); }
            var air = stage.NearAir(d.Pos, 2.5f); if (air != null) { a.Fill(dt / 1.5f); if (d.rest != Duo.Rest.Parked) b.Fill(dt / 1.5f); if (Fx.I != null && Mathx.Hash((int)(time * 60), 3, 9) < dt * 9) Fx.I.Bubbles(d.hero[d.Lead].HeadPos, 3, 0.15f, Vector3.up * 0.5f, 0.05f); } if (a.Empty && !saving) { saving = true; rescue.Saved(cp); director.Saved(); }
        }

        void Turtle(float dt)
        {
            var t = duo.turtle; if (guideNet != null && !guideNet.untie.Done) { float w = guideNet.shake; t.body.effort = 0.15f + 0.5f * w; t.Hang(layout.guide, 5 * Mathf.Sin(time * 8) * w, 7 * Mathf.Sin(time * 6.3f) * w); return; } if (!guideOn) { if (glide) t.Glide(glideTo, glideDir, dt); return; } glide = false;
            // わきの細い洞窟には入れない。入口で待つ
            if (Scene == 1 && Mathf.Abs(At - level.caveAt) < 18 && t.mode != Guide.Mode.Come) { var x = Vector3.Cross(Vector3.up, route.Dir(level.caveAt)).normalized; bool inside = Vector3.Dot(duo.Pos - route.At(level.caveAt), x) > route.Radius(level.caveAt) + 0.2f; if (inside) { t.mode = Guide.Mode.Wait; t.waitAt = level.caveWait; } else if (t.mode == Guide.Mode.Wait) t.mode = Guide.Mode.Lead; } else if (Scene == 1 && t.mode == Guide.Mode.Wait) t.mode = Guide.Mode.Lead;
            t.see = !director.Cut && !t.tight; t.eye = cam.transform.position; t.Step(dt, duo.Pos, duo.Vel, route, world, At, true);
        }

        void View(float dt, Controls c, bool on)
        {
            if (!director.Cut) { var to = goal.HasValue ? goal.Value - duo.Pos : route.At(At + 7) - duo.Pos; rig.assist = tide.speed > 3 && on ? 1 : 0; rig.Look(c, to.normalized, on && c.stick.sqrMagnitude > 0.05f || drive != Vector3.zero, dt); { var h = duo.hero[duo.Lead]; rig.Follow(duo.Pos, duo.Vel, dt, h.HeadPos, h.Foot(true)); } }
            else { var v = director.Now; if (!v.free && !shore.On && world.Dist(v.at) > 0.5f) { float k = world.Sweep(v.at, v.eye, 0.28f); if (k < 1) v.eye = Vector3.Lerp(v.at, v.eye, Mathf.Max(k, 0.2f)); } rig.Shot(v.eye, v.at, v.fov, v.tilt, director.Talk != "" && !v.level ? 0.24f : 0, dt); }
            Shader.SetGlobalVector(WHO, new Vector4(duo.Pos.x, duo.Pos.y, duo.Pos.z, director.Cut ? 0 : 1));
            if (bt < 1) { bt = Mathf.Min(1, bt + dt / bl); float e = bt * bt * (3 - 2 * bt); var t = cam.transform; t.SetPositionAndRotation(Vector3.Lerp(bp, t.position, e), Quaternion.Slerp(bq, t.rotation, e)); cam.fieldOfView = Mathf.Lerp(bf, cam.fieldOfView, e); foreach (var h in duo.hero) { var o = t.position - h.HeadPos; if (o.sqrMagnitude < 0.81f) t.position = h.HeadPos + (o + t.up * 0.3f).normalized * 0.9f; } }
        }

        static readonly int WHO = Shader.PropertyToID("_SeaWho"); readonly float[] veil = new float[3];
        /// <summary>カメラのすぐ前に来たカメと人は、すかして消す（せまい所で、うしろから近すぎる絵にしない）。会話と見せ場では、しない</summary>
        void Clear(float dt)
        {
            var d = duo; bool cut = director.Cut || shore.On; var e = cam.transform.position; var t = d.turtle; var q = t.Rotation; bool ride = d.rest == Duo.Rest.Turtle; float N(int i, float a) { return veil[i] = cut ? 0 : Mathx.Damp(veil[i], a, 0.05f, dt); }
            t.body.gone = N(2, Veil.Of(e, t.pos + q * new Vector3(0, 0.15f, 0.7f), t.pos + q * new Vector3(0, 0.35f, ride ? -1.35f : -0.6f), 1.5f, 2.3f)); for (int i = 0; i < 2; i++) { var h = d.hero[i]; bool lead = i == d.Lead; h.gone = N(i, lead ? Veil.Of(e, h.HeadPos, h.Foot(true), 0.55f, 1.1f) : Mathf.Max(ride ? t.body.gone : 0, Veil.Of(e, h.HeadPos, h.Foot(true), 1.4f, 2.1f))); }
        }

        void Mood(float dt)
        {
            var S = Sea.I; if (S != null) { S.driven = true; var m = shore.On ? Ryugu.Mood.Dawn : Sea.At(MoodAt(At)); if (!shore.On) { m = Ryugu.Mood.Lerp(m, Ryugu.Mood.Deep, Deep(At)); lamps = Mathx.Damp(lamps, palace.Count / 24f, 0.5f, dt); m = Ryugu.Mood.Lerp(m, Ryugu.Mood.Lamps, Mathf.Sqrt(Mathf.Clamp01(lamps))); } if (rise > 0) m = Ryugu.Mood.Lerp(m, Ryugu.Mood.Up, rise); S.mood = m; S.Swim(0, duo.hero[0].transform.position, 1.0f); S.Swim(1, duo.turtle.pos, 1.5f); S.Swim(2, duo.hero[1].transform.position, 1.0f); }
            if (shore.On && S != null) Look.light = S.SunDir; else Look.light = LightFrom(cam.transform.eulerAngles.y); if (Fx.I != null) foreach (var h in duo.hero) { var g = Fx.I.LampAt(h.transform.position + Vector3.up * 0.4f); float k = Mathf.Max(g.r, Mathf.Max(g.g, g.b)); h.hot = k > 0.02f ? new Color(g.r / k, g.g / k, g.b / k, Mathf.Min(0.20f, k * 0.14f)) : Color.clear; }
        }
        /// <summary>場面のさかい目で、海の色がゆっくり入れかわる</summary>
        float MoodAt(float s) { float m = 0; for (int k = 1; k < 5; k++) m += Mathx.Step(route.Span(k).x - 22, route.Span(k).x + 14, s); return m; }
        /// <summary>大潮の、藍色の深みにいる割合（滝を落ちた所から、竜宮の手前まで）</summary>
        float Deep(float s) { return Mathx.Step(level.fall - 16, level.fall + 26, s) * (1 - Mathx.Step(route.Span(4).x + 4, route.Span(4).x + 40, s)); }
        // 人物にあたる光は、いつもカメラの左上から（顔の影が、きれいに落ちる向き）
        static Vector3 LightFrom(float yaw) { float a = (yaw + 180 - 38) * Mathf.Deg2Rad; return new Vector3(Mathf.Sin(a) * 0.74f, 0.80f, Mathf.Cos(a) * 0.74f).normalized; }

        /// <summary>画面のすみの表示に使う 24 個の数（ならびは link.js の AT と同じ）</summary>
        bool words;
        void Hud(bool on)
        {
            var d = duo; var p = cam.WorldToViewportPoint(d.hero[d.Lead].transform.position + Vector3.up * 0.1f); var t = cam.WorldToViewportPoint(d.turtle.pos + Vector3.up * 0.4f); var g = goal.HasValue ? cam.WorldToViewportPoint(goal.Value) : Vector3.zero; var k = d.stroke[d.Lead]; int i = 0;
            hud[i++] = d.pair.Of(0).Level; hud[i++] = d.pair.Of(1).Level; hud[i++] = d.Lead; hud[i++] = k.Ring; hud[i++] = k.Now ? 1 : 0; hud[i++] = k.Flow; hud[i++] = d.pair.Matching && swapOn ? 1 : 0; hud[i++] = shore.On ? 0 : -d.Pos.y; hud[i++] = p.x; hud[i++] = 1 - p.y; hud[i++] = p.z; hud[i++] = t.x; hud[i++] = 1 - t.y; hud[i++] = t.z; hud[i++] = Scene; hud[i++] = At;
            hud[i++] = (int)near; hud[i++] = part; hud[i++] = d.Vel.magnitude; hud[i++] = g.x; hud[i++] = 1 - g.y; hud[i++] = g.z; hud[i++] = goal.HasValue ? (goal.Value - d.Pos).magnitude : -1; hud[i++] = (on ? 1 : 0) | (breathOn ? 2 : 0) | (swapOn ? 4 : 0) | (actOn ? 8 : 0) | (director.Cut ? 16 : 0) | (tide.speed > 1 ? 32 : 0) | (d.rest == Duo.Rest.Parked ? 64 : 0) | (shore.On ? 128 : 0); Web.Hud(hud);
            var w = palace.Words(cam); if (w != "" || words) Web.Send("words", Web.S("p", w)); words = w != "";
        }
    }
}
