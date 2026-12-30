using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>カメラの 1 枚：見る場所・見られる場所・広さ・かたむき</summary>
    public struct View { public Vector3 eye, at; public float fov, tilt; /** 会話の窓のぶんの、上へよせる直しをしない */ public bool level; /** まん中に岩や板があっても、カメラを手前へよせない（場所を自分で確かめたとき） */ public bool free; public View(Vector3 eye, Vector3 at, float fov = 38, float tilt = 0, bool free = false) { this.eye = eye; this.at = at; this.fov = fov; this.tilt = tilt; this.free = free; level = false; } }

    /// <summary>
    /// 話の進行。場面ごとの台本を、上から順に進める（待つ・話す・見せる・遊ばせる）。
    /// せりふの中身はページ（talk.js）が持ち、ここは「どの会話を、いつ、どんなカメラで」だけを決める
    /// </summary>
    public sealed class Director
    {
        readonly Game g; readonly Stack<IEnumerator> main = new Stack<IEnumerator>(), side = new Stack<IEnumerator>(); float mainWait, sideWait, time;
        Func<float, View>[] views; Func<float, View> view; float viewT; string talk = ""; bool talked; float auto; public int chose = -1; public int Line { get; private set; } string hint = "";
        sealed class Stand { public Vector3 from, to; public Quaternion q0 = Quaternion.identity, q1 = Quaternion.identity; public float t = 1, len = 0.6f, deep, sway = 1; public bool on, afloat; }
        readonly Stand[] stand = { new Stand(), new Stand() };
        /// <summary>見せ場のカメラが動いている</summary>
        public bool Cut { get { return view != null; } }
        public View Now { get { return view(viewT); } }
        public bool Saving { get { return side.Count > 0; } }
        /// <summary>いまの会話の名前（無ければ空）</summary>
        public string Talk { get { return talk; } }
        public Director(Game g) { this.g = g; }

        // ---------- 進める ----------
        public void Begin(int cp) { main.Clear(); side.Clear(); mainWait = sideWait = 0; talk = ""; Release(0); stand[0].on = stand[1].on = false; if (cp > 0) { g.control = true; Fade("", 0.8f); } main.Push(Main(cp)); }
        /// <summary>題の画面のうしろ：朝の海に、二人がうかんでいる</summary>
        public void Idle() { main.Clear(); side.Clear(); talk = ""; g.control = false; g.duo.held = true; g.Above(true); Afloat(-AIM * RUN); var v = Dawn(0); Look(t => new View(v.eye + new Vector3(0.8f * Mathf.Sin(t * 0.06f), 0.12f * Mathf.Sin(t * 0.09f), 0.5f * Mathf.Sin(t * 0.045f)), v.at, v.fov), 0); }
        /// <summary>岬の沖に、二人をうかべる（顔は、手前のカメラのほう）</summary>
        void Afloat(Vector3 o = default) { Vector3 K = SPOT[0] + o + Vector3.up * Shore.Y, A = SPOT[1] + o + Vector3.up * Shore.Y; Put(0, K, new Vector3(-1, 0, -0.32f), "float", 0, true, 0.40f); Put(1, A, new Vector3(-1, 0, 0.34f), "float", 0, true, 0.40f); g.shore.Body(0, K, 1); g.shore.Body(1, A, 1); g.shore.Body(2, Vector3.zero, 0); }
        public void Step(float dt) { time += dt; viewT += dt; Turn(main, ref mainWait, dt); Turn(side, ref sideWait, dt); Poses(dt); if (talk != "" && g.auto) { auto -= dt; if (auto <= 0) { int n = Line + 1; if (views != null && n < views.Length) { auto = 0.7f; OnLine(n); } else talked = true; } } }
        static void Turn(Stack<IEnumerator> s, ref float wait, float dt)
        {
            if (wait > 0) { wait -= dt; if (wait > 0) return; } for (int i = 0; i < 60 && s.Count > 0; i++) { var e = s.Peek(); if (!e.MoveNext()) { if (s.Count > 0 && s.Peek() == e) s.Pop(); continue; } var c = e.Current; if (c is IEnumerator n) { s.Push(n); continue; } if (c is float f) wait = f; return; }
        }
        public void Heard(Order o)
        {
            if (o.c == "line" && o.id == talk) OnLine(o.n); else if (o.c == "talked" && o.id == talk) talked = true; else if (o.c == "chose") chose = o.n;
            else if (o.c == "act") { int who = o.who == "aoi" ? 1 : 0; var h = g.duo.hero[who]; if (g.duo.held && o.id != "" && h.Has(o.id)) h.Play(o.id, 0.28f, o.v > 0 ? o.v : 1); }
        }
        void OnLine(int n) { Line = n; if (views == null || n >= views.Length || views[n] == null) return; bool same = n == 0 && Same(views[0](0)); if (n == 0 && !same) { foreach (var s in stand) s.t = 1; Poses(0); } Look(views[n], same ? 0.9f : 0); }
        /// <summary>いまのカメラと、だいたい同じ向き・近い所か。ちがう向きなら、海の中をふり回さずに、切りかえる（二人も、その間に立つ所へ着いたことにする）</summary>
        bool Same(View v) { var t = g.cam.transform; return Vector3.Dot((v.at - v.eye).normalized, t.forward) > 0.6f && (v.eye - t.position).magnitude < 7; }

        // ---------- 道具 ----------
        void Look(Func<float, View> v, float blend) { g.Blend(blend); view = v; viewT = 0; }
        void Release(float blend) { if (view == null) return; if (Vector3.Dot(g.cam.transform.forward, g.rig.Aim) < 0.25f) blend = 0; g.Blend(blend); view = null; }    // 正面の顔のカメラから、うしろのカメラへは、ぐるりと回さずに、切りかえる
        /// <summary>会話。v = 1 行目から順に使うカメラ（null = 前のまま）</summary>
        IEnumerator Say(string id, params Func<float, View>[] v)
        {
            Hint(""); g.control = false; g.duo.held = true; talk = id; Line = -1; talked = false; views = v; auto = 0.4f; Web.Send("talk", Web.S("id", id)); while (!talked) yield return null; talk = ""; views = null;
        }
        /// <summary>会話のあと、泳ぎにもどる</summary>
        void Play(Vector3 dir, float blend = 0.9f) { stand[0].on = stand[1].on = false; g.duo.Resume(dir); g.rig.yaw = Mathf.Atan2(dir.x, dir.z) * Mathf.Rad2Deg; g.rig.pitch = -Mathf.Asin(Mathf.Clamp(dir.normalized.y, -1, 1)) * Mathf.Rad2Deg; g.rig.Snap(); Release(blend); g.control = true; }
        /// <summary>遊びながらの、短いやりとり（止まらない）</summary>
        void Chat(string id) { Web.Send("chat", Web.S("id", id)); }
        void Hint(string id) { if (hint == id) return; hint = id; Web.Send("hint", Web.S("id", id)); }
        void Fade(string kind, float sec) { Web.Send("fade", Web.S("k", kind) + Web.N("s", sec)); }
        void Zone(int n) { Web.Send("zone", Web.N("n", n)); }
        /// <summary>会話のない場面の、3D の顔（空 = 動きに付いている表情）</summary>
        void Feel(string kurenai, string aoi) { Web.Send("feel", Web.S("k", kurenai) + Web.S("a", aoi)); }
        void Sound(string k) { Web.Send("sound", Web.S("k", k)); }

        void Put(int who, Vector3 p, Vector3 face, string motion, float sec = 0.7f, bool afloat = false, float deep = 0)
        {
            var h = g.duo.hero[who]; var s = stand[who]; s.from = h.transform.position; s.q0 = h.transform.rotation; s.to = p; s.q1 = Quaternion.LookRotation(Flat(face)); s.t = sec <= 0 ? 1 : 0; s.len = Mathf.Max(sec, 0.01f); s.sway = 1; s.on = true; s.afloat = afloat; s.deep = deep; if (motion != null) h.Play(motion, sec <= 0 ? 0 : 0.35f, 1, motion == "float" && who == 1 ? 1.9f : 0); if (sec <= 0) Poses(0);
        }
        void Poses(float dt)
        {
            for (int i = 0; i < 2; i++)
            {
                var s = stand[i]; if (!s.on) continue; s.t = Mathf.Min(1, s.t + dt / s.len); float k = s.t * s.t * (3 - 2 * s.t); var to = s.afloat ? Shore.Float(s.to.x, s.to.z, s.deep, g.sea) : s.to + Vector3.up * (0.045f * s.sway * Mathf.Sin(time * 1.25f + i * 1.9f)); var q = s.q1 * Quaternion.Euler(1.6f * s.sway * Mathf.Sin(time * 0.9f + i * 2.2f), 0, 1.8f * s.sway * Mathf.Sin(time * 0.75f + i)); g.duo.hero[i].transform.SetPositionAndRotation(Vector3.Lerp(s.from, to, k), Quaternion.Slerp(s.q0, q, k));
            }
        }
        static Vector3 Flat(Vector3 v) { v.y = 0; return v.sqrMagnitude > 1e-6f ? v.normalized : Vector3.forward; }
        static Vector3 RightOf(Vector3 d) { return Vector3.Cross(Vector3.up, Flat(d)).normalized; }
        static float E(float t, float len) { t = Mathf.Clamp01(t / len); return t * t * (3 - 2 * t); }
        /// <summary>2 人を、c のあたりに、face を向いてならばせる（紅が左、蒼が右）</summary>
        void Pair(Vector3 c, Vector3 face, float sec = 0.8f, string k = "float", string a = "float", float gap = 1.05f) { var x = RightOf(face); Put(0, c - x * (gap / 2), Flat(face) + x * 0.35f, k, sec); Put(1, c + x * (gap / 2), Flat(face) - x * 0.35f, a, sec); }
        /// <summary>2 人の正面から（顔が見える）。side = 左右のずれ, far = 距離</summary>
        Func<float, View> Two(Vector3 c, Vector3 face, float side = 0.35f, float far = 2.7f, float fov = 34) { var f = Flat(face); var x = RightOf(face); return t => new View(c + f * (far - 0.10f * E(t, 6)) + x * side + Vector3.up * 0.42f, c + Vector3.up * 0.30f, fov); }
        /// <summary>1 人の顔に寄る</summary>
        Func<float, View> Close(int who, Vector3 face, float side = 0.25f, float far = 1.35f) { return t => { var h = g.duo.hero[who]; var f = Flat(face); var p = h.transform.position + Vector3.up * 0.52f; return new View(p + f * (far - 0.06f * E(t, 5)) + RightOf(face) * side + Vector3.up * 0.10f, p + Vector3.up * 0.02f, 32); }; }
        /// <summary>2 人の肩ごしに、at を見る（カメラは、いつも背中より上）</summary>
        Func<float, View> Over(Vector3 c, Vector3 at, float far = 3.4f, float up = 1.15f, float fov = 44) { var f = Flat(at - c); var x = RightOf(f); return t => new View(c - f * (far - 0.35f * E(t, 6)) + x * 0.9f + Vector3.up * up, Vector3.Lerp(c + f * 3, at, 0.6f), fov); }

        // ---------- 台本 ----------
        IEnumerator Main(int cp)
        {
            if (cp <= 0) yield return Opening(); if (cp <= 1) yield return Meadow(cp); if (cp <= 4) yield return Gate(cp); if (cp <= 5) yield return Grave(cp); if (cp <= 6) yield return Tide(cp); yield return Hall(cp); yield return Ending(); g.Finish();
        }

        // ---------- はじまりの海 ----------
        /// <summary>紅がとび出す時刻（秒）</summary>
        public const float LEAP = 2.35f;
        const float DIP = 0.30f, GAP = 0.24f, RUN = 26;    // もぐりおわる時刻, 蒼のおくれ（秒）, 波の下を走る長さ（m）
        static readonly Vector3 MID = new Vector3(0.14f, 0, -0.05f), AIM = new Vector3(196, 0, -47).normalized; static readonly Vector3[] SPOT = { new Vector3(0, 0, 0.50f), new Vector3(0.28f, 0, -0.60f) };    // 二人のまん中, 開聞岳へ向かう向き, 会話のときの場所
        static float Bell(float u) { return u <= 0 || u >= 1 ? 0 : Mathf.Sin(u * Mathf.PI); }
        /// <summary>波の下を走る二人の場所（高さは 0 として）。左右を入れかわりながら、開聞岳のほうへ。おわりは、会話のときの場所</summary>
        public static Vector3 Wake(float t, int who) { float u = Mathf.Clamp01((t - DIP) / (LEAP - DIP)); return MID + AIM * (RUN * (Mathf.Pow(u, 1.25f) - 1)) + (SPOT[who] - MID) * (Mathf.Cos(u * Mathf.PI * 2) * (1 + 0.7f * Mathf.Sin(u * Mathf.PI))); }
        /// <summary>腰が、水の面より何 m 下か。うかんでいる → 少し上がって、もぐる → 走る → とび出す → 落ちて、ゆれて、うかぶ</summary>
        public static float Deep(float t, int who)
        {
            const float REST = 0.40f; float u = t - LEAP - GAP * who; if (u < 0) { float d = t - 0.07f * who; if (d <= 0) return REST; if (d < 0.15f) return REST - 0.16f * Mathf.Sin(d / 0.15f * Mathf.PI / 2); float v = Mathf.Min(1, (d - 0.15f) / 0.33f); return Mathf.Lerp(REST - 0.16f, 1.75f, v * v); }
            float top = who == 0 ? -0.58f : -0.16f, k = u / 0.42f; if (k < 1) return Mathf.Lerp(1.75f, top, 1 - (1 - k) * (1 - k)); u -= 0.42f; return REST + (top - REST) * Mathf.Exp(-2.8f * u) * (Mathf.Cos(4.3f * u) + 2.8f / 4.3f * Mathf.Sin(4.3f * u));
        }
        /// <summary>こちらを向いた時を 0 として、何度回ったか。もぐるときに開聞岳のほうへ、とび出してまたこちらへ（二人は、たがいに逆へ回る）</summary>
        public static float Spin(float t, int who) { return (who == 0 ? 180 : -180) * (E(t, 0.42f) + E(t - LEAP - GAP * who - 0.10f, 0.52f)); }
        /// <summary>はじまりのカメラ。題の画面の場所から、波のすぐ上まで下りて二人を追い、とび出す所で止まって、しぶきに少しおされる</summary>
        public static View Dawn(float t)
        {
            float q = Mathf.Max(0, t - LEAP - 0.12f), run = Mathf.Lerp(-RUN - 9.7f, -4.3f, E(t - 0.30f, LEAP + 0.05f)) - 0.45f * (1 - Mathf.Exp(-7 * q)) + 0.20f * q, y = Mathf.Lerp(1.25f, 0.44f, E(t - 0.10f, 1.1f)) + 0.20f * E(t - LEAP + 0.55f, 0.9f), up = Mathf.Lerp(6.2f, 2.2f, E(t, 1.0f)) + 2.6f * E(t - LEAP + 0.45f, 0.7f) - 1.4f * E(t - LEAP - 0.60f, 0.7f);
            var eye = MID + AIM * run + new Vector3(-AIM.z, 0, AIM.x) * (0.40f * Mathf.Sin(t * 2.1f) * Bell(t / (LEAP + 0.2f))) + Vector3.up * (Shore.Y + y); return new View(eye, eye + AIM * 30 + Vector3.up * (30 * Mathf.Tan(up * Mathf.Deg2Rad)), 40 + 14 * E(t - 0.10f, 0.9f) - 12 * E(t - LEAP + 0.40f, 0.7f));
        }
        /// <summary>もぐって、走って、とび出すまで。題の画面から、そのままつづく</summary>
        IEnumerator Burst()
        {
            var turn = new[] { stand[0].q1, stand[1].q1 }; bool[] dip = new bool[2], up = new bool[2], back = new bool[2]; float t = 0, wash = 0; Look(_ => Dawn(t), 0.5f); while (t < LEAP + 1.15f)
            {
                float dt = Mathf.Min(Time.deltaTime, 0.05f); t += dt; wash += dt; bool w = wash > 0.022f; if (w) wash = 0; for (int i = 0; i < 2; i++)
                {
                    float u = t - LEAP - GAP * i; var p = Wake(t, i); var s = stand[i]; s.to = p; s.deep = Deep(t, i); s.q1 = Quaternion.AngleAxis(Spin(t, i), Vector3.up) * turn[i]; g.shore.Body(i, new Vector3(p.x, Shore.Y, p.z), u < 0 ? Mathf.Lerp(1, 0.75f, E(t, 0.5f)) : 0.75f + 0.25f * E(u, 0.5f) + 0.6f * Bell(u / 0.9f)); var f = Shore.Float(p.x, p.z, 0, g.sea);
                    if (!dip[i] && t > 0.24f + 0.07f * i) { dip[i] = true; if (i == 0) Sound("dip"); if (Fx.I != null) Fx.I.Splash(f, 0.35f); } if (w && t > 0.55f && u < 0 && Fx.I != null) Fx.I.Wash(f + AIM * 0.5f, AIM, 1);
                    if (!up[i] && u > 0.09f) { up[i] = true; Sound("leap"); g.duo.hero[i].Play("jump", 0.10f, 1, 0.42f); if (Fx.I != null) Fx.I.Splash(f, i == 0 ? 1.35f : 0.9f); } if (!back[i] && u > 0.84f) { back[i] = true; g.duo.hero[i].Play("float", 0.45f, 1, i == 1 ? 1.9f : 0); if (Fx.I != null) Fx.I.Splash(f, 0.4f); }
                }
                yield return null;
            }
            for (int i = 0; i < 2; i++) { stand[i].q1 = turn[i]; g.shore.Body(i, SPOT[i] + Vector3.up * Shore.Y, 1); }
        }

        IEnumerator Opening()
        {
            // 朝。岬の沖に、二人がうかんでいる。向こうに開聞岳
            g.Above(true); g.control = false; g.duo.held = true; float Y = Shore.Y; Afloat(g.auto ? default : -AIM * RUN); var shell = g.shore.Put("First shell", Shapes.Shell(0), g.stage.ShellMat, 0.44f);
            Web.Send("title"); Fade("", 0.9f); if (g.auto) { Look(t => Dawn(LEAP + 1.2f), 0); yield return 0.8f; } else yield return Burst();
            Func<float, View> two = t => new View(new Vector3(-3.35f, Y + 0.64f, 0.42f + 0.10f * E(t, 6)), new Vector3(0.1f, Y + 0.57f, -0.18f), 34), k1 = t => new View(new Vector3(-1.75f, Y + 0.52f, 0.72f), new Vector3(0, Y + 0.27f, 0.42f), 32), a1 = t => new View(new Vector3(-1.55f, Y + 0.50f, -0.90f), new Vector3(0.28f, Y + 0.26f, -0.56f), 32), ins = t => new View(new Vector3(-0.80f + 0.03f * E(t, 6), Y + 0.66f - 0.05f * E(t, 6), -0.33f), new Vector3(-0.44f, Y + 0.02f, -0.30f), 30);
            float sz = -0.30f, after = g.auto ? 9 : LEAP + 1.15f; yield return Say2("start", n => { if (n == 2) shell.gameObject.SetActive(true); if (n == 5) sz = -0.03f; g.duo.hero[0].look = new Vector2(0, n == 7 ? -0.30f : 0); }, () => { after += Mathf.Min(Time.deltaTime, 0.05f); for (int i = 0; i < 2; i++) stand[i].deep = Deep(after, i); var p = new Vector3(-0.42f, 0, sz); shell.position = Shore.Float(p.x, p.z, -0.03f, g.sea); shell.rotation = Quaternion.Euler(-60 + 5 * Mathf.Sin(time * 1.3f), -94 + 4 * Mathf.Sin(time * 0.6f), 4 * Mathf.Sin(time * 1.7f)); }, k1, two, a1, ins, a1, k1, two, k1);
            Prop.Kill(shell.gameObject); g.duo.hero[0].look = Vector2.zero; g.Got(0); yield return 0.15f; Sound("dive"); Fade("foam", 0.45f); yield return 0.5f;
            // もぐる。白い泡がはれると、金色の草原
            g.Above(false); stand[0].on = stand[1].on = false; g.duo.held = false; g.duo.rest = Duo.Rest.Beside; g.duo.pair.Hand(0); var p0 = new Vector3(0, -0.9f, -1.5f); var d0 = new Vector3(0, -0.30f, 1).normalized; g.duo.Put(p0, d0); g.drive = d0; for (int i = 0; i < 2; i++) { g.duo.swim[i].Push(4.2f); g.duo.anim[i].Pull(1.4f); } if (Fx.I != null) { Fx.I.Bubbles(p0 + d0 * 2, 90, 1.5f, d0 * 2 + Vector3.up, 0.13f); }
            Look(t => { var b = g.duo.Pos; return new View(new Vector3(3.4f - 1.2f * E(t, 4), -1.5f - 0.5f * E(t, 4), b.z + 3.6f - 5.8f * E(t, 4.2f)), b + new Vector3(0, -0.1f, 0.4f + 1.9f * E(t, 4.2f)), 46); }, 0); g.Work(); Fade("", 0.6f); yield return 1.4f; Zone(0); yield return g.auto ? 0.3f : 2.6f; g.drive = Vector3.zero; g.rig.yaw = 0; g.rig.pitch = 8; g.rig.Snap(); Release(1.4f); g.control = true;
        }
        /// <summary>会話のあいだ、行の始まりと毎コマに、ほかのこともする</summary>
        IEnumerator Say2(string id, Action<int> on, Action each, params Func<float, View>[] v) { int was = -1; var e = Say(id, v); while (e.MoveNext()) { if (Line != was) { for (int i = was + 1; i <= Line; i++) on?.Invoke(i); was = Line; } each?.Invoke(); yield return e.Current; } }

        IEnumerator Meadow(int cp)
        {
            var T = g.duo.turtle; g.breathOn = false; g.swapOn = true; g.actOn = true;
            if (cp < 1)
            {
                g.Save(0); Hint("move"); float go = 0; var was = g.duo.Pos; while (go < 7) { go += Mathf.Min(1, (g.duo.Pos - was).magnitude); was = g.duo.Pos; yield return null; } Hint("stroke"); int n0 = g.strokes; float t0 = time; while (g.strokes < n0 + 2 && time - t0 < 16) yield return null; Hint(g.stage.Shells < 1 && g.At < 24 ? "shell" : ""); while (g.stage.Shells < 1 && g.At < 26) yield return null; Hint("");
                // 網にからまったウミガメ
                g.limit = 54; g.goal = g.layout.guide; var net = g.guideNet; while ((T.pos - g.duo.Pos).magnitude > 9.5f) yield return null; var d = Flat(T.pos - g.duo.Pos); var c = T.pos - d * 4.6f + Vector3.up * 0.5f; c = g.Open(c); Pair(c, d); yield return Say("net", Over(c, T.pos), Close(1, d, 0.3f), Two(c, d), Close(0, d, -0.3f)); if (g.duo.Lead == 0) { Play(d); Hint("swap"); while (g.duo.Lead == 0 && !net.untie.Done) yield return null; } else Play(d);
                while (!net.untie.Done) { Hint(g.duo.Lead == 0 ? "swap" : (g.near == Stage.Near.Net) ? "untie" : ""); yield return null; } Hint(""); g.goal = null; yield return Freed(d); g.limit = 1e9f; g.Save(1);
            }
            else { g.duo.rest = Duo.Rest.Turtle; g.guideOn = true; }
            g.breathOn = true; bool saidSwap = false, saidMatch = false; while (g.At < g.route.Span(1).x - 3)
            {
                var b = g.duo.pair.Of(g.duo.Lead); if (!saidSwap && b.Level < 0.72f) { saidSwap = true; Hint("breath"); } else if (saidSwap && !saidMatch && g.duo.pair.Matching) { saidMatch = true; Hint("match"); } else if (hint == "breath" && g.swaps > 0 || hint == "match" && !g.duo.pair.Matching) Hint(""); yield return null;
            }
            Hint("");
        }
        /// <summary>網から出たカメが、二人のまわりを泳ぎ、ふり返る。背中につかまる</summary>
        IEnumerator Freed(Vector3 d)
        {
            var T = g.duo.turtle; g.control = false; g.duo.held = true; var c = g.duo.Pos; Pair(c, d, 0.6f, "joy", "relief"); g.guideOn = false; Vector3 p0 = T.pos; float t = 0, a0 = Mathf.Atan2(p0.z - c.z, p0.x - c.x); Look(q => new View(c - d * (6.6f - 0.9f * E(q, 5)) + RightOf(d) * 1.9f + Vector3.up * (2.3f - 0.5f * E(q, 5)), Vector3.Lerp(c + Vector3.up * 0.3f, T.pos, 0.30f), 44), 0.6f); Sound("free"); var was = T.pos;
            while (t < 5.2f) { t += Mathf.Min(Time.deltaTime, 0.05f); float a = a0 + 5.6f * E(t, 5.2f) * 1.05f, r = Mathf.Lerp((p0 - c).magnitude, 2.9f, E(t, 1.6f)); var to = c + new Vector3(Mathf.Cos(a) * r, 0.35f + 0.9f * Mathf.Sin(E(t, 5.2f) * Mathf.PI), Mathf.Sin(a) * r); to = Vector3.Lerp(p0, to, E(t, 1.2f)); var v = to - was; T.Put(to, v.sqrMagnitude > 1e-6f ? v.normalized : d); T.body.effort = 0.9f; was = to; yield return null; }
            var x = RightOf(d); T.Put(c + d * 2.1f + x * 0.9f + Vector3.up * 0.1f, (-d * 0.4f + x).normalized); T.body.effort = 0.25f; Vector3 by = c + x * 1.62f - d * 1.18f + Vector3.up * 0.06f, fc = (d * 0.8f - x * 0.6f).normalized; Func<float, View> Near(Func<float, View> v) { return q => { T.Put(by + Vector3.up * 0.05f * Mathf.Sin(time * 1.3f), fc); return v(q); }; }    // 2 行目からは、カメは蒼のすぐ横へ（前に置くと、カメラがカメの中に入る）
            yield return Say("ride", Over(c, T.pos, 3.0f, 0.95f, 40), Near(Close(1, d, 0.3f)), Near(Two(c, d)), Near(Two(c, d, -0.5f))); g.duo.rest = Duo.Rest.Turtle; T.Put(c + d * 1.7f + x * 1.5f, d); g.guideOn = true; Play(d); Sound("ride"); yield return 1.0f; Hint("rider"); yield return 4.5f; Hint("");
        }

        IEnumerator Gate(int cp)
        {
            g.duo.rest = Duo.Rest.Turtle; g.breathOn = g.swapOn = g.actOn = g.guideOn = true; if (cp < 2) g.Save(2); Zone(1); yield return 1.2f; Chat("gate"); bool stream = g.At > 190, head = g.At > 236, cave = g.At > 230, inside = false, rock = false;
            while (g.At < g.route.Span(2).x - 4)
            {
                if (!stream && g.At > 160) { stream = true; Chat("stream"); } if (!rock && g.near == Stage.Near.Rock) { rock = true; Hint("smash"); } else if (g.near == Stage.Near.RockWrong) Hint("smash_k"); else if (g.near == Stage.Near.NetWrong) Hint(g.duo.turtle.mode == Guide.Mode.Wait ? "untie_far" : "untie_a"); else if (hint == "smash" && g.near != Stage.Near.Rock || hint == "smash_k" || hint == "untie_a" || hint == "untie_far") Hint("");
                if (!cave && g.At > g.level.caveAt - 9) { cave = true; Chat("cave"); } if (!inside && (g.duo.Pos - g.level.caveRoom).magnitude < 4) { inside = true; Chat("cave_in"); } if (!head && g.At > 221) { head = true; Chat(g.duo.Lead == 0 ? "head_k" : "head_a"); }
                yield return null;
            }
            Hint("");
        }

        IEnumerator Grave(int cp)
        {
            var W = g.wreck; g.duo.rest = Duo.Rest.Turtle; g.breathOn = g.swapOn = g.actOn = g.guideOn = true; Zone(2); Sound("dark"); while (g.At < 296) yield return null;
            // 赤い光。きのうの敵が、まだ動いている
            { var face = W.body.World(new Vector3(0, 3.2f, -Wreck.B - 3)); var c = g.Open(g.route.At(g.route.Nearest(new Vector3(5, -36, 299)))); var d = Flat(face - c); Pair(c, d); g.Rider(c + RightOf(d) * 2.4f - d * 0.4f, d); g.guideOn = false; yield return Say("wreck", t => new View(c - d * 3.6f + RightOf(d) * 0.8f + Vector3.up * (1.5f + 0.2f * E(t, 5)), Vector3.Lerp(c, face, 0.75f), 50), t => new View(face + new Vector3(-3.2f, 1.6f + 0.2f * E(t, 6), -7.5f), face + new Vector3(0, 0.3f, 0), 40), Two(c, d), Close(1, d), Close(0, d, -0.25f), Two(c, d, -0.4f)); g.guideOn = true; Play(d); }
            W.Arm(); g.Save(5); g.duo.turtle.mode = Guide.Mode.Come; Hint("valves"); float t0 = time; while (W.step == WreckPlay.Step.Outside) { int k = W.Closed(g.duo.Pos); if (k >= 0) g.goal = W.ValveAt(k); if (hint == "valves" && time - t0 > 7) Hint(""); Hint(g.near == Stage.Near.Rock ? "smash" : g.near == Stage.Near.RockWrong ? "smash_k" : g.near == Stage.Near.Net ? "untie" : g.near == Stage.Near.NetWrong ? "untie_a" : hint == "valves" ? hint : ""); yield return null; }
            // とびらが開く
            Hint(""); g.control = false; { var p = W.Front; var o = (p - W.Core).normalized; var x = Vector3.Cross(Vector3.up, o).normalized; Look(t => new View(p + o * (7.6f - 1.9f * E(t, 3.4f)) + x * (0.8f - 0.8f * E(t, 3.4f)), p, 42), 0.7f); yield return 2.9f;    /* 穴と芯が、まっすぐならぶ所から。暗い奥で、赤い芯がまだ回っている */ Release(0.8f); g.control = true; } Chat("door"); Hint("enter"); g.goal = Vector3.Lerp(W.Front, W.Core, 0.34f); while (W.step == WreckPlay.Step.Open) yield return null; Hint(""); g.goal = W.Core; g.duo.turtle.mode = Guide.Mode.Wait; g.duo.turtle.waitAt = W.FrontOut + Vector3.up * 1.8f + RightOf(Flat(W.Front - W.FrontOut)) * 4.2f; g.swapOn = false; g.duo.rest = Duo.Rest.Turtle; Chat("inside"); Sound("inside");
            while (W.step == WreckPlay.Step.Inside) { Hint(g.corePart >= 0 ? (g.duo.Lead == 0 ? "core_k" : "core_a") : ""); yield return null; }
            yield return Split();
        }
        /// <summary>ふり返った人の肩ごしに、とじていく入口を見あげる</summary>
        public static View Shut(WreckPlay W, float t) { float k = E(t, 2.4f); return new View(W.body.World(new Vector3(0.9f - 0.15f * k, 3.0f, 3.2f - 0.3f * k)), W.body.World(new Vector3(-3.84f, 3.84f, -3.19f)), 46, 4, true); }
        /// <summary>とじこめられた人の、顔から、ひいていく（まわりの暗さと、上からの細い光が見える所まで）</summary>
        public static View Alone(Vector3 cell, Vector3 face, float t) { float k = E(t, 3.2f); return new View(cell + Quaternion.LookRotation(-face) * Vector3.Lerp(new Vector3(-0.40f, 0.74f, -1.60f), new Vector3(-0.95f, 1.45f, -3.25f), k), cell + Vector3.up * (0.56f - 0.10f * k), 40, 5); }
        /// <summary>とじこめられた人のしぐさ：どの動きを、その何秒目から、何秒</summary>
        public static readonly (string m, float from, float len)[] ALONE = { ("startle", 0.45f, 1.05f), ("scared", 0.75f, 2.30f) };
        /// <summary>芯が止まり、入口がくずれる。中の 1 人と、外の 1 人</summary>
        IEnumerator Split()
        {
            var W = g.wreck; Hint(""); g.goal = null; int L = g.duo.Lead, R = 1 - L; g.control = false; g.duo.held = true; g.rig.Shake(1); Sound("crash"); g.duo.pair.apart = true; g.swapOn = false; var q = W.body.root.rotation; Vector3 cell = W.Cell, look = W.CellFace;
            yield return 0.26f;
            // ふり返ると、入口に板が次々と落ちて、外の光が細くなり、消える
            Put(L, W.Witness, W.Front - W.Witness, "startle", 0); Look(t => Shut(W, t), 0); for (int i = 0; i < Wreck.PLATES; i++) { yield return Wreck.Land(i) - (i == 0 ? 0.26f : Wreck.Land(i - 1)); g.rig.Shake(0.35f); } yield return 0.8f;
            // 暗い中に、ひとり
            Put(L, cell, look, ALONE[0].m, 0); g.duo.hero[L].Clock = ALONE[0].from; Look(t => Alone(cell, look, t), 0); yield return ALONE[0].len; g.duo.hero[L].Play(ALONE[1].m, 0.4f, 1, ALONE[1].from); Sound("hush"); yield return ALONE[1].len;
            // 外。もう 1 人は、カメのそばにいる
            Vector3 up = (W.FrontOut - W.Front).normalized, o = W.Front + up * 2.0f, d = Flat(W.Front - W.FrontOut); g.guideOn = false; g.duo.turtle.Put(o + RightOf(d) * 2.4f + d * 0.4f + Vector3.up * 0.5f, d); g.duo.turtle.body.effort = 0.3f; Put(R, o, d, "surprise", 0); Look(t => new View(o - d * (3.5f - 0.3f * E(t, 4)) - RightOf(d) * 1.5f + Vector3.up * 1.0f, Vector3.Lerp(o, W.Front, 0.26f) + d * 0.3f, 46), 0); yield return 0.9f; g.duo.Hand(R); yield return Say(R == 0 ? "split_k" : "split_a", t => new View(o - d * 3.2f - RightOf(d) * 1.5f + Vector3.up * 1.0f, Vector3.Lerp(o, W.Front, 0.12f) + d * 0.3f, 46), Close(R, d, 0.28f), t => new View(W.Top + new Vector3(3.5f, 3.6f, -7.5f), W.Top, 44), Close(R, d, -0.28f));
            var alone = g.duo.hero[L]; string kneel = Grasp.Motion(R); void Wait() { alone.Clock = 0.30f + 0.26f * Mathf.Sin(time * 0.8f); }    // ひざをついて、待っている
            g.duo.rest = Duo.Rest.Parked; g.duo.park = Grasp.Place(W.floor, look, false) + Vector3.up * alone.HipHeight(kneel); g.duo.parkRot = Quaternion.LookRotation(look); alone.Play(kneel, 0); alone.Speed(0); W.Seal(R); g.duo.turtle.waitAt = o + RightOf(d) * 2.6f + Vector3.up * 0.4f; g.duo.turtle.mode = Guide.Mode.Wait; Play((W.TopOut - o).normalized); g.goal = W.Top; g.guideOn = true; stand[L].on = false; Hint("lid"); Sound("rescue");
            while (W.step == WreckPlay.Step.Split) { Wait(); Hint(g.near == Stage.Near.Rock ? "smash" : g.near == Stage.Near.Net ? "untie" : "lid"); yield return null; } Hint("meet"); Vector3 hole = W.Top - (W.TopOut - W.Top).normalized * 1.4f; while ((g.duo.Pos - cell).magnitude > 2.1f) { Wait(); g.goal = W.Inside(g.duo.Pos) ? cell : hole; yield return null; }
            // 手をつかむ
            Hint(""); g.goal = null; W.Meet(); g.control = false; g.duo.held = true; yield return Catch(R, W.floor, look);
            // せき止められていた潮が、いっせいに動く
            Vector3 rear = W.Rear, n = W.RearUp, sx = q * Vector3.right, away = q * Vector3.forward, mid = W.body.World(new Vector3(-2.4f, 1.9f, 1.6f)), c1 = mid + q * new Vector3(-0.9f, 0.45f, 0.6f);
            Sound("rumble"); W.Strain(); Put(0, c1 - sx * 0.82f, away + sx * 0.35f, "surprise", 0); Put(1, c1 + sx * 0.60f, away - sx * 0.05f, "startle", 0); Look(t => new View(mid + q * new Vector3(-3.0f + 0.25f * E(t, 1.8f), 1.25f, -3.2f + 0.7f * E(t, 1.8f)), mid + q * new Vector3(1.0f, 1.0f, 5.4f), 44, 1.6f * Mathf.Sin(t * 29) * Mathf.Clamp01(t), true), 0); yield return 1.8f;
            // 内から破れる。流れにのって、外へ
            W.Burst(); Sound("burst"); g.rig.Shake(1); Put(0, rear + n * 4.6f - sx * 0.44f, away, "swim", 1.45f); Put(1, rear + n * 4.4f + sx * 0.44f, away, "swim", 1.55f); Look(t => { var m = (g.duo.hero[0].transform.position + g.duo.hero[1].transform.position) / 2; return new View(m + q * new Vector3(-0.7f, 0.34f, -3.3f + 0.7f * E(t, 1)), Vector3.Lerp(m, rear, 0.8f) + n * 0.6f, 46 + 20 * E(t, 1.0f), 5 * Mathf.Sin(t * 9) * Mathf.Exp(-1.5f * t), true); }, 0.25f); yield return 0.70f;
            // 外から、もう一度
            W.Burst(); g.duo.turtle.Put(rear + n * 5.4f - sx * 3.4f, away); Put(0, rear - n * 1.6f - sx * 0.42f, away, "swim", 0); Put(1, rear - n * 1.9f + sx * 0.42f, away, "swim", 0); Put(0, rear + n * 10.5f - sx * 0.7f, away, null, 1.7f); Put(1, rear + n * 10.0f + sx * 0.5f, away, null, 1.7f); Look(t => new View(rear + n * (8.6f + 0.8f * E(t, 1.6f)) + sx * 2.3f - Vector3.up * 0.5f, rear + n * (0.6f + 4.2f * E(t, 1.5f)), 56, -7, true), 0); yield return 1.15f; Fade("foam", 0.45f); yield return 0.5f; g.duo.pair.apart = false;
        }

        /// <summary>上の穴からさす光の中。ひざをついて待っていた相方の手をとり、引き起こす（R = 助けに来た人）</summary>
        IEnumerator Catch(int R, Vector3 floor, Vector3 face)
        {
            var h = g.duo.hero; string m = Grasp.Motion(R); var r = RightOf(face); float t = 0; bool rang = false; for (int i = 0; i < 2; i++) { Put(i, Grasp.Place(floor, face, i == R) + Vector3.up * h[i].HipHeight(m), face, m, 0); stand[i].sway = 0; h[i].Speed(0); h[i].Clock = Grasp.START; }
            var held = floor + Quaternion.LookRotation(face) * new Vector3(-0.05f, 0.70f, 0.13f);    // 手がつながる所。そのあとは、つないだ手について行く
            Action run = () => { float dt = Mathf.Min(Time.deltaTime, 0.05f), c; t += dt; c = Grasp.Clock(t); foreach (var o in h) o.Clock = c; if (c > Grasp.MEET) held = Mathx.Damp(held, (h[R].Hand(false) + h[1 - R].Hand(true)) / 2, 0.10f, dt); if (!rang && c > Grasp.MEET - 0.35f) { rang = true; Sound("hand"); } };
            Look(v => new View(floor + face * (2.95f - 0.25f * E(v, 1.6f)) + r * 0.25f + Vector3.up * 1.10f, floor + Vector3.up * 0.86f, 36), 0); while (Grasp.Clock(t) < Grasp.MEET - 0.45f) { run(); yield return null; }
            Func<float, View> hands = v => new View(held + face * 0.95f + r * 0.12f + Vector3.up * 0.10f, held + Vector3.up * 0.02f, 27); Look(hands, 0); while (Grasp.Clock(t) < Grasp.MEET + 0.30f) { run(); yield return null; }
            yield return Say2(R == 0 ? "hand_k" : "hand_a", null, run, hands, v => new View(floor + face * (1.85f - 0.10f * E(v, 5)) - r * 0.28f + Vector3.up * 1.36f, floor + Vector3.up * 1.22f, 38)); for (float u = 0; u < (g.auto ? 0.1f : 0.6f); u += Time.deltaTime) { run(); yield return null; }
        }

        /// <summary>大潮の始まり。前から顔をとらえ、流れの横をまわって、うしろへつく。b = 流される人のいる所, f = 流れの向き。カメは右にいるので、左をまわる</summary>
        public static View Surge(Vector3 b, Vector3 f, float t)
        {
            float k = E(t, 2.9f), a = Mathf.Lerp(22, 172, k) * Mathf.Deg2Rad, r = 3.3f + 0.9f * k; var x = RightOf(f);
            return new View(b + (f * Mathf.Cos(a) - x * Mathf.Sin(a)) * r + Vector3.up * (0.25f + 0.85f * k), b + x * (0.7f * (1 - k)) + f * (5 * k * k * k), 48 + 8 * k);
        }
        IEnumerator Tide(int cp)
        {
            var T = g.tide; stand[0].on = stand[1].on = false; Hint(""); g.duo.held = false; g.duo.rest = Duo.Rest.Turtle; g.duo.pair.apart = false; g.duo.pair.Of(0).Fill(1); g.duo.pair.Of(1).Fill(1); g.breathOn = false; g.actOn = false; g.swapOn = true; g.guideOn = true; g.goal = null; g.limit = 1e9f; g.duo.turtle.mode = Guide.Mode.Lead; g.duo.trade = g.duo.turtle.tight = true; T.rings.Rewind(0); if (T.rings.all.Length > 0 && g.duo.Lead == 1) g.duo.pair.Hand(0); float s = T.From - 10; var d = g.route.Dir(s); g.duo.Put(g.route.At(s), d); g.duo.anim[g.duo.Lead].Pull(0.9f); g.duo.turtle.Put(g.route.At(s) + RightOf(d) * 1.6f, d); g.At = s; g.rig.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; g.rig.pitch = 10; g.rig.Snap(); g.Save(6); g.Friends(true); g.Work(); g.control = false; g.drive = d; Release(0); T.Begin(); if (Fx.I != null) Fx.I.Bubbles(g.duo.Pos + d * 2, 120, 2.6f, d * 6, 0.14f);
            Look(t => Surge(g.duo.Pos, g.route.Dir(g.At + 2), t), 0); Fade("", 0.5f); Sound("tide"); float u = 0; while (u < 2.6f) { u += Mathf.Min(Time.deltaTime, 0.05f); g.drive = g.route.Dir(g.At + 4); if (u > 1.2f && u - Time.deltaTime <= 1.2f) { Zone(3); Chat("tide"); } yield return null; }
            g.drive = Vector3.zero; Release(0.7f); g.control = true; Hint("rings"); float t1 = time; int at = 0; float fall = TidePlay.TimeOf(TidePlay.FIRST - 1); while (!T.Over) { if (hint == "rings" && (time - t1 > 8 || T.rings.Good > 2)) Hint(""); if (at == 0 && T.Clock > fall + 0.9f) { at = 1; Sound("fall"); g.rig.Shake(0.7f); Chat("fall"); } else if (at == 1 && T.Clock > fall + 5.4f) { at = 2; Chat("deep"); } yield return null; }
            Hint(""); Sound("still"); T.Halt(); g.duo.trade = g.duo.turtle.tight = false; float top = T.speed; u = 0; while (u < 3) { u += Mathf.Min(Time.deltaTime, 0.05f); T.speed = Mathf.Lerp(top, 0, E(u, 3)); yield return null; } T.speed = 0; T.Clear();
        }

        IEnumerator Hall(int cp)
        {
            // 竜宮。音が消えて、ひろった願いが、一つずつ灯になる
            var P = g.palace; g.duo.rest = Duo.Rest.Turtle; g.breathOn = false; g.swapOn = g.actOn = g.guideOn = true; g.duo.turtle.mode = Guide.Mode.Lead; g.Save(7); g.Friends(false); Zone(4); if (cp >= 7) g.Work(); g.goal = P.hall + Vector3.up * 5; while ((Flat2(g.duo.Pos) - Flat2(P.hall)).magnitude > 17) yield return null;
            g.control = false; g.duo.held = true; g.guideOn = false;
            {
                var c = g.Open(P.hall + new Vector3(0, 4.2f, -6)); var d = Vector3.forward; var H = g.duo.hero; var list = new List<int>(g.stage.found); int n = Mathf.Clamp(list.Count, 1, 24); float turn = VigilTurn(n), end = VigilEnd(n), t = 0; bool back = false, said = false;
                Put(0, c + new Vector3(-0.6f, 0, 0), new Vector3(0.36f, 0, 1), "float", 0); Put(1, c + new Vector3(0.6f, 0, 0), new Vector3(-0.36f, 0, 1), "float", 0); g.Rider(c + new Vector3(-3.8f, -1.3f, 3.4f), d); P.Begin(list, c + new Vector3(0, -0.06f, 0.42f)); Sound("lamps"); Feel("sparkle", "gentle"); Look(_ => Vigil(t, n, c, P.gate), 0);
                while (t < end)
                {
                    t += Mathf.Min(Time.deltaTime, 0.05f); if (!said && t > turn - 0.9f) { said = true; Chat("hush"); }
                    if (!back && t >= turn) { back = true; Put(0, c + new Vector3(-0.6f, 0, 0), VigilFace(0), null, 1.7f); Put(1, c + new Vector3(0.6f, 0, 0), VigilFace(1), null, 2.0f); Feel("gentle", "smile"); }
                    // 目で、灯を追う。さいごに、顔を見合わせる
                    float a = E(t - 0.7f, 1.5f), b = E(t - VIGIL_FACE + 0.6f, 1.0f), f = E(t - turn + 1.5f, 1.5f), m = E(t - turn - 1.7f - 0.35f, 0.9f), m0 = E(t - turn - 1.7f, 0.9f); for (int i = 0; i < 2; i++) { float e = i == 0 ? -1 : 1; H[i].look = Vector2.Lerp(Vector2.Lerp(Vector2.Lerp(new Vector2(0.22f * e, 0.16f - 0.46f * a), new Vector2(-0.45f, -0.16f), b), new Vector2(0.10f * e, -0.30f), f), new Vector2(-0.52f * e, 0.02f), i == 0 ? m0 : m); }
                    yield return null;
                }
                H[0].look = H[1].look = Vector2.zero; Feel("", ""); Play(d, 1.4f); g.guideOn = false;
            }
            // カメが、門の奥から、小さな箱を運んでくる
            { var T = g.duo.turtle; g.duo.rest = Duo.Rest.Beside; g.duo.Resume(g.duo.swim[g.duo.Lead].dir); Vector3 e = P.boxAt + new Vector3(0, 1.05f, 0.9f), stand = Palace.Await(P.boxAt); void Come() { float l = (g.duo.Pos - stand).magnitude; g.goal = l > (g.goal.HasValue ? 1.6f : 3.0f) ? stand : (Vector3?)null; g.show = T.pos; } { float w = 0; while (w < 2.0f) { w += Mathf.Min(Time.deltaTime, 0.05f); Come(); yield return null; } } g.Let(); var a = T.pos; float t = 0; var was = a; Hint("look"); while (t < Palace.FERRY) { t += Mathf.Min(Time.deltaTime, 0.05f); var p = Palace.Ferry(t, a, P.gate, P.boxAt); var v = p - was; var dir = v.sqrMagnitude > 1e-6f ? v.normalized : Vector3.back; T.Put(p, Vector3.Slerp(T.Rotation * Vector3.forward, dir, 0.12f).normalized); T.body.effort = 0.35f; was = p; Come(); P.carried = Palace.Beacon(t); if (t > Palace.LOAD + 0.2f) P.Bring(T.pos + T.Rotation * new Vector3(0, 0.30f, 0.05f), T.Rotation); yield return null; } T.waitAt = e + new Vector3(3.1f, 1.0f, 1.9f); T.mode = Guide.Mode.Wait; g.guideOn = true; Vector3 o = P.box.position; var oq = P.box.rotation; var fq = Quaternion.Euler(0, 180, 0); for (float u = 0; u < 1;) { u = Mathf.Min(1, u + Mathf.Min(Time.deltaTime, 0.05f) / 0.95f); float k = u * u * (3 - 2 * u); P.carried = Palace.Beacon(Palace.FERRY + 0.95f * u); P.Bring(Vector3.Lerp(o, P.boxAt, k) + new Vector3(0, 0.10f * Mathf.Sin(u * Mathf.PI), -0.22f * Mathf.Sin(u * Mathf.PI)), Quaternion.Slerp(oq, fq, k)); yield return null; } P.Bring(P.boxAt, fq); P.carried = 0; if (Fx.I != null) Fx.I.Dust(P.boxAt, new Color(0.62f, 0.54f, 0.44f, 0.4f), 7, 0.4f, 0.5f); }
            Hint("box"); g.show = null; g.goal = P.boxAt + new Vector3(0, 2.3f, -1.6f); while ((g.duo.Pos - P.boxAt).magnitude > 4.4f) yield return null; Hint(""); g.goal = null;
            { var c = P.boxAt + new Vector3(0, 1.30f, -1.5f); var d = Vector3.forward; Pair(c, d, 1.0f, "float", "float", 1.25f); yield return Say("box", t => new View(P.boxAt + new Vector3(0, 3.55f - 0.25f * E(t, 5), -3.5f + 0.25f * E(t, 5)), P.boxAt + new Vector3(0, 0.55f, -0.35f), 42), Close(1, d, -0.32f), Close(0, d, 0.32f), t => Choice(P.boxAt, t)); chose = -1; Web.Send("ask", Web.S("id", "box")); if (g.auto) chose = g.autoChoice; while (chose < 0) yield return null; g.box = chose + 1; 
                if (chose == 0)
                {
                    // かたかたとふるえるふた → 光があふれる → 立ちのぼる竜宮 → 肩をならべて見あげる二人 → その背中ごしに、消えていく。切りかえのたびに、しぐさと表情も替える
                    var H = g.duo.hero; float s = -0.9f; int cut = 0; Feel("normal", "normal"); Pair(c + DREAM_NEAR, d, 0.9f, null, null, 1.05f); Look(_ => Dream(s, c, P.gate), 0.8f);
                    while (s < 0 || !P.Done)
                    {
                        s += Mathf.Min(Time.deltaTime, 0.05f); P.stir = E(s + 0.9f, 0.8f); if (cut == 0 && s >= 0) { cut = 1; Sound("open"); P.Open(); Feel("surprise", "surprise"); H[0].Play("surprise", 0.14f); H[1].Play("surprise", 0.20f); }
                        else if (cut == 1 && s >= DREAM_BOX) { cut = 2; Pair(c, d, 0, "float", "float", DREAM_GAP); Feel("sparkle", "surprise"); } else if (cut == 2 && s >= DREAM_FACE) { cut = 3; H[0].Play("surprise", 0, 0.24f, 0.45f); H[1].Play("pray", 0, 0.42f, 0.5f); }
                        else if (cut == 3 && s >= DREAM_FACE + 1.2f) { cut = 4; Feel("sparkle", "sparkle"); } for (int i = 0; i < 2; i++) H[i].look = DreamLook(s, i); yield return null;
                    }
                    yield return g.auto ? 0.2f : 1.6f; H[0].look = H[1].look = Vector2.zero; Feel("", ""); yield break;
                }
                {
                    // とじたままの箱へ、手を合わせる → 門の向こうへ、灯が一つずつつづき、カメたちが帰っていく → 顔を見合わせる
                    var H = g.duo.hero; float s = 0; int cut = 0; Feel("calm", "calm"); Look(_ => Part(s, c, P.gate), 0.8f); Sound("leave");
                    while (s < PART_END)
                    {
                        s += Mathf.Min(Time.deltaTime, 0.05f); P.rest = E(s - 0.8f, 1.6f); if (cut == 0 && s >= 0.25f) { cut = 1; H[0].Play("pray", 0.35f); H[1].Play("pray", 0.35f); }
                        else if (cut == 1 && s >= PART_GO) { cut = 2; P.Leave(); Pair(c, d, 0, "float", "float", 1.25f); Feel("normal", "normal"); } else if (cut == 2 && s >= PART_GO + 1.3f) { cut = 3; H[0].Play("wave", 0.25f); }
                        else if (cut == 3 && s >= PART_FACE) { cut = 4; Pair(c, d, 0, "float", "float", DREAM_GAP); Feel("sparkle", "normal"); } else if (cut == 4 && s >= PART_FACE + 1.1f) { cut = 5; Feel("laugh", "normal"); } else if (cut == 5 && s >= PART_FACE + 1.6f) { cut = 6; Feel("laugh", "happy"); }
                        for (int i = 0; i < 2; i++) H[i].look = PartLook(s, i); yield return null;
                    }
                    yield return g.auto ? 0.2f : 1.0f; H[0].look = H[1].look = Vector2.zero; Feel("", "");
                }
            }
        }

        /// <summary>願いが灯になるのを見まもるカメラ。n = 灯の数、c = 二人のまん中。前から二人の顔（VIGIL_FACE 秒まで）→ 右の壁をつたう灯を追って、門と屋根へ（VigilTurn まで）→ ふり返る二人と、灯のともった門（VigilEnd まで）</summary>
        public static View Vigil(float t, int n, Vector3 c, Vector3 gate)
        {
            if (t < VIGIL_FACE) return new View(c + new Vector3(0.42f - 0.24f * t, -0.12f + 0.05f * t, 2.62f - 0.10f * t), c + new Vector3(0, 0.40f + 0.12f * t, 0), 42);
            float turn = VigilTurn(n), wall = VigilWall(n), s = t - VIGIL_FACE; if (t >= turn) { s = t - turn; return new View(c + new Vector3(-0.75f + 0.20f * s, -0.52f + 0.05f * s, -4.1f + 0.36f * s), c + new Vector3(0, 1.55f - 0.12f * s, 3), 50); }
            float u = Mathf.Lerp(n > 8 ? 0 : n > 6 ? 0.47f : n > 4 ? 0.73f : 0.92f, 1, E(s, wall - VIGIL_FACE)), w = E(t - wall + 0.8f, turn - wall + 0.4f), yaw = Mathf.Lerp(88, 3, u) * Mathf.Deg2Rad, up = (Mathf.Lerp(3, 0, u) + 7 * w) * Mathf.Deg2Rad; var eye = c + Vector3.Lerp(new Vector3(-2.2f, 0.1f, -1.9f), new Vector3(0.7f, 0.2f, -4.2f), u) + new Vector3(-0.09f, 0.10f, -0.14f) * s;
            return new View(eye, eye + 20 * new Vector3(Mathf.Sin(yaw) * Mathf.Cos(up), Mathf.Sin(up), Mathf.Cos(yaw) * Mathf.Cos(up)), 58);
        }
        /// <summary>ふり返ったときの、体の向き（紅は左、蒼は右に立つ）</summary>
        public static Vector3 VigilFace(int who) { return new Vector3(who == 0 ? 0.42f : -0.42f, 0, -0.91f); }
        public const float VIGIL_FACE = 3.2f;
        static float VigilWall(int n) { int last = -1; for (int i = 0; i < n; i++) if (Palace.Seat(i, n) < Palace.WALLS) last = i; return Mathf.Max(VIGIL_FACE + 1.6f, last < 0 ? 0 : Palace.Arrive(last, n)); }    // 壁の灯が、ともりおわる時刻
        public static float VigilTurn(int n) { return Mathf.Max(VigilWall(n) + 1.6f, Palace.Arrive(n - 1, n)) + 0.6f; }
        public static float VigilEnd(int n) { return VigilTurn(n) + 3.4f; }

        /// <summary>箱を「あける」か「おいていく」かを選ぶときのカメラ。両わきに札がならぶので、箱はいつも画面の左右のまん中に置く</summary>
        public static View Choice(Vector3 box, float t) { float x = 0.95f - 0.35f * E(t, 7); return new View(box + new Vector3(x, 1.60f, 2.95f), box + new Vector3(-x * 0.4f / 2.95f, 0.98f, -0.4f), 46); }

        /// <summary>箱をあけて、むかしの竜宮の幻が立ちのぼるカメラ。t = あけてからの秒、c = 二人のまん中。ひらく箱と、光をあびる二人（DREAM_BOX まで）→ 全景（DREAM_FACE まで）→ 見あげる二人の顔（DREAM_BACK まで）→ 二人の背中ごしに、消えていく幻。切りかえは、曲の和音が変わる所に合わせる</summary>
        public static View Dream(float t, Vector3 c, Vector3 gate)
        {
            if (t < DREAM_BOX)
            {
                // 箱へ寄る → ふたがあいたら、光を追うように、二人の顔へ
                var b = c + new Vector3(0, -1.30f, 1.5f); float e = E(t + 0.9f, 1.4f), f = E(t - 0.12f, DREAM_BOX); Vector3 Go(Vector3 p0, Vector3 p1, Vector3 p2) { return b + Vector3.Lerp(p0, p1, e) + (p2 - p1) * f; }
                return new View(Go(new Vector3(0.62f, 1.60f, 2.95f), new Vector3(0.36f, 1.12f, 2.05f), new Vector3(0.12f, 1.42f, 1.08f)), Go(new Vector3(-0.08f, 0.98f, -0.4f), new Vector3(-0.04f, 0.80f, -0.5f), new Vector3(0.0f, 1.42f, -1.0f)), 46 - 2 * f);
            }
            if (t < DREAM_FACE) { t += 0.5f; return new View(gate + new Vector3(3.2f - 0.62f * t, 3.2f + 3.4f * E(t, 6.4f) + 0.05f * t, -19 - 17.0f * E(t, 6.4f) + 0.45f * Mathf.Max(0, t - 6.0f)), gate + new Vector3(0, 5.2f + 8.4f * E(t, 5.6f), 0), 57 + 12 * E(t, 6.4f)); }
            if (t < DREAM_BACK) { t -= DREAM_FACE; return new View(c + new Vector3(-0.05f + 0.05f * t, 0.64f - 0.01f * t, 2.02f - 0.10f * t), c + new Vector3(-0.01f + 0.01f * t, 0.48f + 0.01f * t, 0), 34); }
            t -= DREAM_BACK; return new View(c + new Vector3(0.80f - 0.13f * t, -0.60f - 0.02f * t, -3.1f - 0.22f * t), gate + new Vector3(0, 8.2f + 0.25f * t, -4), 62);
        }
        public const float DREAM_BOX = 1.4f, DREAM_FACE = 5.6f, DREAM_BACK = 8.4f, DREAM_GAP = 0.86f;
        /// <summary>箱を、そのままおいていくカメラ。とじた箱へ手を合わせる二人（PART_GO 秒まで）→ 二人の上をこえて門へ寄り、つづいていく灯を見る（PART_FACE まで）→ 顔を見合わせる二人。c = 二人のまん中</summary>
        public const float PART_GO = 2.6f, PART_FACE = 8.2f, PART_END = 11.0f;
        public static View Part(float t, Vector3 c, Vector3 gate)
        {
            if (t < PART_GO) { var b = c + new Vector3(0, -1.30f, 1.5f); float u = t / PART_GO, e = 0.5f * u + 0.5f * E(u, 1); return new View(b + Vector3.Lerp(new Vector3(0.62f, 1.60f, 2.95f), new Vector3(0.30f, 1.38f, 2.30f), e), b + Vector3.Lerp(new Vector3(-0.08f, 0.98f, -0.4f), new Vector3(-0.03f, 0.92f, -0.5f), e), 46); }
            if (t < PART_FACE) { float s = t - PART_GO, L = PART_FACE - PART_GO, e = 0.25f * s / L + 0.75f * E(s, L); return new View(c + new Vector3(-0.9f + 1.0f * e, 0.25f + 1.95f * E(s, 3.3f), -4.2f + 6.4f * e), gate + new Vector3(0, 6.4f - 2.8f * e, 5), 50); }
            t -= PART_FACE; return new View(c + new Vector3(0.08f - 0.05f * t, 0.64f - 0.01f * t, 2.06f - 0.10f * t), c + new Vector3(0.01f - 0.01f * t, 0.48f + 0.01f * t, 0), 34);
        }
        /// <summary>そのあいだの、二人の場所（二人のまん中から）</summary>
        public static Vector3 PartSpot(float t, int who) { float x = t < PART_FACE ? 0.625f : DREAM_GAP / 2; return new Vector3(who == 0 ? -x : x, 0, 0); }
        /// <summary>そのあいだの、二人の顔の向き。箱 → 遠くの灯 → さいごに、紅が先に、となりを見る</summary>
        public static Vector2 PartLook(float t, int who) { float w = t - 0.2f * who, e = E(t - PART_FACE - 0.6f - 0.35f * who, 0.9f), far = -0.20f * E(w - PART_GO - 0.2f, 1.6f) + 0.08f * E(w - PART_GO - 2.4f, 2.4f); return new Vector2((who == 0 ? -0.46f : 0.46f) * e, 0.20f * E(t, 0.6f) * (1 - E(t - PART_GO + 0.5f, 1.2f)) + far * (1 - e)); }
        /// <summary>そのあいだの、二人の場所（二人のまん中から）</summary>
        public static Vector3 DreamSpot(float t, int who) { float e = t < DREAM_BOX ? E(t + 0.9f, 0.9f) : 0, x = t < DREAM_BOX ? Mathf.Lerp(0.625f, 0.525f, e) : DREAM_GAP / 2; return new Vector3(who == 0 ? -x : x, 0, 0) + DREAM_NEAR * e; }
        static readonly Vector3 DREAM_NEAR = new Vector3(0, -0.34f, 0.50f);
        /// <summary>そのあいだの、二人の顔の向き（x = 左右, y = 下が正）</summary>
        public static Vector2 DreamLook(float t, int who) { float w = t - 0.2f * who; return new Vector2((who == 0 ? -0.10f : 0.10f) * E(t - 1, 2), 0.28f * E(t + 0.9f, 0.7f) * (1 - E(w - 0.45f, 1.2f)) - 0.42f * E(w - 0.8f, 1.7f) + 0.17f * (E(t - 4.5f, 1.0f) - E(t - DREAM_BACK, 0.9f))); }

        /// <summary>光へ向かって上がっていくカメラ。はじめは、置いてきた願いの灯をうしろに。二人の下へ回りこんで、さいごは明るい水面を見あげる。c0 = はじめの、二人のまん中</summary>
        public static View Rise(float t, Vector3 c0)
        {
            float e = E(t - 0.5f, 3.8f), late = Mathf.Max(0, t - 3.4f); var c = c0 + Vector3.up * RISE * t;
            return new View(c + Vector3.Lerp(new Vector3(0.9f - 0.12f * t, 1.55f, -4.0f), new Vector3(1.2f, -3.25f - 0.10f * late, -2.8f), e), c + Vector3.Lerp(new Vector3(-0.40f, -0.05f, 0), new Vector3(-0.62f, 0.55f, 0.35f), e), Mathf.Lerp(46, 54, e));
        }
        /// <summary>上がっていくカメの場所（二人の、左うしろ）</summary>
        public static Vector3 RiseTurtle(float t, Vector3 c0) { return c0 + new Vector3(-2.75f + 0.02f * t, 0.2f + 1.30f * t, 1.7f - 0.10f * t); }
        /// <summary>上がっていく体の向き（頭の先）</summary>
        public static Vector3 RiseBody(float t, int who) { float e = E(t - 0.5f, 3.4f); return new Vector3(who == 0 ? 0.12f : -0.10f, Mathf.Lerp(0.90f, 0.66f, e), Mathf.Lerp(-0.42f, -0.75f, e)); }
        public const float RISE = 1.25f;

        IEnumerator Ending()
        {
            // 光へ向かって、上がっていく。二人は手前（-z）を向き、うしろに、願いの灯と日の光
            var T = g.duo.turtle; Sound("rise"); g.guideOn = false;
            {
                var c = g.palace.hall + new Vector3(0, 9, -3); g.duo.held = true; for (int i = 0; i < 2; i++) { Put(i, c + new Vector3(i == 0 ? -0.6f : 0.6f, 0, 0), new Vector3(0, 0, -1), "float", 0); g.duo.hero[i].Play("swim", 0.4f); } T.Put(RiseTurtle(0, c), new Vector3(0.05f, 0.84f, -0.53f).normalized); T.body.effort = 0.7f;
                float t = 0; bool white = false; Look(_ => Rise(t, c), 0); Feel("gentle", "smile");
                while (t < 6.7f)
                {
                    float dt = Mathf.Min(Time.deltaTime, 0.05f), was = t; t += dt; if (!white && t > 5.0f) { white = true; Fade("white", 1.6f); }
                    for (int i = 0; i < 2; i++) { stand[i].to = c + new Vector3(i == 0 ? -0.6f : 0.6f, RISE * t, 0); stand[i].from = stand[i].to; stand[i].q0 = stand[i].q1 = Quaternion.LookRotation(RiseBody(t, i), new Vector3(0, -RiseBody(t, i).z, RiseBody(t, i).y)); }
                    T.Put(RiseTurtle(t, c), new Vector3(0.05f, 0.84f, -0.53f).normalized); if (Fx.I != null && (int)(t * 8) != (int)(was * 8)) Fx.I.Bubbles(c + Vector3.up * RISE * t, 3, 0.9f, Vector3.up * 1.4f, 0.07f); g.rise = E(t - 0.5f, 4.6f); yield return null;
                }
                Feel("", "");
            }
            g.rise = 0; g.Above(true); float Y = Shore.Y; Afloat(); var tp = new Vector3(1.6f, 0, -2.5f); g.shore.Body(2, tp, 1.2f);
            var blank = g.shore.Put("Blank shell", Shapes.Blank, Prop.Mat(new Color(1.0f, 0.96f, 0.88f), 0.55f, null, false, 0.45f, 1.6f), 0.44f); Action float3 = () => { T.Put(Shore.Float(tp.x, tp.z, 0.16f, g.sea), new Vector3(-0.8f, 0.05f, 0.6f).normalized); T.body.effort = 0.1f; };
            Look(t => new View(new Vector3(-3.45f, Y + 0.64f, 0.36f), new Vector3(0.1f, Y + 0.56f, -0.25f), 35), 0); Sound("shore"); float3(); Fade("", 1.8f); { float t = 0; while (t < 2.2f) { t += Mathf.Min(Time.deltaTime, 0.05f); float3(); yield return null; } }
            bool gone = false; float gt = 0; yield return Say2("end", n => { if (n == 2) { gone = true; Sound("splash"); } if (n == 3) blank.gameObject.SetActive(true); }, () => { if (!gone) float3(); else { gt += Mathf.Min(Time.deltaTime, 0.05f); T.Put(Shore.Float(tp.x - gt * 0.9f, tp.z - gt * 0.35f, 0.16f + gt * gt * 0.5f, g.sea), new Vector3(-0.8f, -0.45f, -0.35f).normalized); T.body.effort = 0.6f; g.shore.Body(2, T.pos, gt < 1.6f ? 1.2f : 0); } blank.position = Shore.Float(-0.44f, 0.34f, -0.03f, g.sea); blank.rotation = Quaternion.Euler(-60 + 5 * Mathf.Sin(time * 1.3f), -94, 4 * Mathf.Sin(time * 1.7f)); }, t => new View(new Vector3(-1.75f, Y + 0.52f, 0.72f), new Vector3(0, Y + 0.27f, 0.42f), 32), t => new View(new Vector3(-1.55f, Y + 0.50f, -0.90f), new Vector3(0.28f, Y + 0.26f, -0.56f), 32), t => new View(new Vector3(-3.4f, Y + 0.95f, 0.9f), new Vector3(-0.2f, Y + 0.1f, -0.9f), 40), t => new View(new Vector3(-0.82f + 0.03f * E(t, 6), Y + 0.66f - 0.05f * E(t, 6), 0.31f), new Vector3(-0.46f, Y + 0.02f, 0.34f), 30), t => new View(new Vector3(-1.55f, Y + 0.50f, -0.90f), new Vector3(0.28f, Y + 0.26f, -0.56f), 32), t => new View(new Vector3(-1.45f, Y + 0.55f, 0.72f), new Vector3(0, Y + 0.27f, 0.44f), 31));
            // 字の無い貝に、朝の光がすける。言葉で締めない
            const float HIGH = 1.30f; Sound("last"); Hero H0 = g.duo.hero[0], H1 = g.duo.hero[1]; H0.Play("wave", 1.3f, 0, HIGH); H0.look = new Vector2(-0.34f, -0.30f); H1.look = new Vector2(-0.50f, -0.20f); Vector3 b0 = blank.position; var bq = blank.rotation; float up = 0; Vector3 Held() { return H0.Hand(false) + new Vector3(0, 0.125f, 0); } var hp = new Vector3(-0.12f, Y + 0.51f, 0.68f);
            Look(t => { float e = E(t, 9.5f); return new View(Vector3.Lerp(new Vector3(-1.76f, Y + 0.36f, 0.14f), new Vector3(-1.14f, Y + 0.27f, 0.30f), e), Vector3.Lerp(new Vector3(0.05f, Y + 0.38f, 0.20f), hp + new Vector3(0.04f, -0.03f, -0.10f), e), 38 - 7 * e); }, 1.2f);
            var bm = blank.GetComponent<MeshRenderer>().sharedMaterial; var halo = Fx.I != null ? Fx.I.Lamp(b0, 0.55f, new Color(1.0f, 0.86f, 0.62f, 0.5f), 0, 0.03f) : null; for (bool fading = false; up < 10.2f;) { up += Mathf.Min(Time.deltaTime, 0.05f); float e = E(up, 1.3f), sun = E(up - 1.6f, 6.5f); H0.Clock = HIGH + 0.07f * Mathf.Sin(up * 0.7f); hp = Vector3.Lerp(hp, Held(), up < 1.4f ? 0.2f : 1 - Mathf.Exp(-Time.deltaTime * 2.6f)); blank.position = Vector3.Lerp(b0, Held(), e) + Vector3.up * 0.10f * Mathf.Sin(e * Mathf.PI); blank.rotation = Quaternion.Slerp(bq, Quaternion.Euler(-6 + 2 * Mathf.Sin(time), 104, 4 * Mathf.Sin(time * 0.8f)), e); if (halo != null) { halo.p = blank.position + new Vector3(0.12f, 0.03f, 0); halo.k = 0.9f * sun; } bm.SetFloat("_Glow", 0.55f + 0.75f * sun); if (!fading && up > (g.auto ? 5.0f : 7.6f)) { fading = true; Fade("white", 2.4f); } yield return null; } if (halo != null) Fx.I.lights.Remove(halo); H0.look = H1.look = Vector2.zero; Prop.Kill(blank.gameObject);
        }
        static Vector3 Flat2(Vector3 v) { v.y = 0; return v; }

        // ---------- 息が切れたとき ----------
        public void Saved() { if (side.Count == 0) side.Push(Rescue()); }
        IEnumerator Rescue()
        {
            g.control = false; Web.Send("saved"); Sound("faint"); var h = g.duo.hero[g.duo.Lead]; h.Play("stun", 0.4f); g.duo.anim[g.duo.Lead].Act("stun", 0.4f, 1, 2, true); yield return 0.7f; Fade("foam", 0.5f); yield return 0.6f; g.Back(); yield return 0.25f; Fade("", 0.7f); yield return 0.35f; g.control = true; if (g.rescue.Total == 1) Chat("saved"); g.saving = false;
        }
    }
}
