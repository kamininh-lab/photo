using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering.Universal;

namespace Shio
{
    /// <summary>はじまり。場面にはこの部品だけを置き、ほかの物は、動きだしてから全部ここで作る</summary>
    public sealed class Boot : MonoBehaviour
    {
        public Camera cam; public Shader[] shaders; public TextAsset[] packs; public static Boot I; public World w; public RoomView room; public KageView kage; public Fx fx; public Doll rui, kg; readonly float[] key = new float[12], hud = new float[40]; readonly StringBuilder sb = new StringBuilder(4096); bool ready, paused, started; float time, fps = 60, adaptT, quickT, scale = 1; int press, slowN, fastN, quickN, quickS; public float quality; UniversalRenderPipelineAsset urp; public bool manual; Bot bot; [System.NonSerialized] public float[] camOver; float edge, edge2, put, put2;
        Shader Sh(string n) { foreach (var s in shaders) if (s != null && s.name == n) return s; return Shader.Find(n); }
        static Texture2D Pic(string name) { var t = new Texture2D(2, 2, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave }; var b = Host.Pack(name); if (b == null) { Debug.LogWarning("絵がありません " + name); return t; } t.LoadImage(b, true); return t; }

        void Start()
        {
            I = this; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; urp = UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset; gameObject.name = "Web"; if (cam == null) cam = Camera.main; cam.clearFlags = CameraClearFlags.SolidColor; cam.nearClipPlane = 0.12f; cam.farClipPlane = 1600; cam.backgroundColor = new Color(0.04f, 0.10f, 0.32f); Application.runInBackground = true;
            var rig = new RigDef(new Pack(Host.Pack("rig.tpk")).head); var clips = new ClipSet(new Pack(Host.Pack("clips.tpk")), rig); w = new World(clips); room = new RoomView(w.room, Sh("Shio/Stage"), Sh("Shio/StageClear")); kage = new KageView(Sh("Shio/Kage")); var hm = new HeroModel(Host.Pack("rui.bytes"), Sh("Shio/Hero"), Host.Pack("rui.lift"), Host.Pack("rui.morph")); rui = new Doll(hm, Sh("Shio/Kage"), rig, clips); kg = new Doll(new HeroModel(hm), Sh("Shio/Kage"), rig, clips, 1) { tint = new Color(1.05f, 0.62f, 1.55f, 0.88f) }; kg.hero.shown = false; fx = new Fx(Sh("Shio/Fx"), new Pack(Host.Pack("fx.tpk")), Pic("fx.png"), Pic("petal.png"), room) { doll = rui, twin = kg };
            Look.glow = 0.46f; Look.threshold = 0.93f; Top(); ready = true; Out("[\"ready\"]"); Flush();
        }

        /// <summary>題の画面：沖の岩に立つルイが、月の下の塔を見上げる</summary>
        void Top() { started = paused = false; w.Quiet(); var q = RoomView.TITLE; w.hero.Reset(new V3(q.x, q.y, q.z), 0.24f); w.hero.Calm(0.24f); fx.Clear(); put = put2 = 0; }

        // ---- ページから ----
        public void Call(string s)
        {
            var j = Js.Parse(s); switch (j.S("k"))
            {
                case "start": w.Begin(j.I("level"), Mathf.Clamp(j.I("area"), 0, World.AREAS - 1), j.B("keep")); if (j.Has("mem")) w.mem = j.I("mem"); fx.Clear(); started = true; paused = false; put = put2 = 0; break;
                case "title": Top(); break;
                case "pause": paused = j.B("on"); break;
                case "size": { int W = j.I("w"), H = j.I("h"); if (W > 0 && H > 0 && (Screen.width != W || Screen.height != H)) Screen.SetResolution(W, H, false); break; }
                case "quality": quality = j.F("v"); Fit(true); break;
                case "eye": w.cam.mild = j.B("mild"); if (j.Has("follow")) w.cam.follow = j.I("follow"); break;
                case "manual": manual = j.B("on"); break;
                case "step": { int n = j.I("n", 1); float dt = j.F("dt", 1 / 60f); bool q = j.B("quiet"); for (int i = 0; i < n; i++) { Batch.mute = q || i < n - 1; Frame(dt, true); } Batch.mute = false; break; }
                case "bot": bot = j.I("skill", -1) < 0 ? null : new Bot(j.I("skill"), (uint)j.I("seed", 7)); break;
                case "cam": { var a = j["v"]; if (a.Count < 7) { camOver = null; break; } camOver = new float[7]; for (int i = 0; i < 7; i++) camOver[i] = a[i].Num; break; }
                case "cheat": Cheat(j); break;
                case "state": { var h = w.hero; Out("[\"state\"," + N(h.p.x) + "," + N(h.p.y) + "," + N(h.p.z) + "," + N(h.yaw) + "," + Q(h.st.ToString()) + "," + Q(h.clip) + "," + N(h.t) + "," + N(h.hp) + "," + w.alive + "," + w.wave + "," + N(w.rank) + "," + N(w.clock) + "," + N(fps) + "," + N(urp != null ? urp.renderScale : 1) + "," + w.area + "," + w.sc + "," + N(w.blue) + "," + N(w.blueT) + "," + w.mem + "," + N(w.cam.yaw) + "," + N(w.cam.pitch) + "," + N(w.cam.pos.y) + "," + N(w.cam.fov) + "," + w.wi + "," + N(w.room.sea) + "," + w.falls + "," + Q(w.twin.ph.ToString()) + "," + h.form + "," + h.forms + "," + h.Lv + "," + N(w.gift) + "," + (w.wa[0].on ? 1 : 0) + "," + (w.mark.any ? 1 : 0) + "," + w.miss + "," + w.Turn + "]"); Flush(); break; }
            }
        }
        /// <summary>検査のための命令（遊びでは使わない）</summary>
        void Cheat(Js j)
        {
            float y = w.room.halls[w.area].c.y; if (j.Has("hp")) w.hero.hp = j.F("hp"); if (j.Has("free")) { w.free = j.B("free"); foreach (var o in w.f) o.on = false; } if (j.Has("sc")) { w.sc = j.I("sc"); foreach (var o in w.f) o.on = false; } if (j.Has("blue")) w.blue = j.F("blue"); if (j.Has("solve")) w.room.Solve(); if (j.Has("fhp")) foreach (var o in w.f) if (o.on) o.hp = j.F("fhp");
            if (j.Has("forms")) w.hero.forms = j.I("forms"); if (j.Has("form")) { w.hero.forms = Mathf.Max(w.hero.forms, j.I("form") + 1); w.hero.Shift(j.I("form")); } if (j.Has("give")) w.Give(j.I("give")); if (j.Has("show")) w.room.Show(j.I("show"), true); if (j.Has("hold")) w.room.swings[j.I("hold")].hold = 5; if (j.Has("open")) { w.sc = 9; foreach (var o in w.f) o.on = false; w.room.halls[w.area].shut = false; w.room.turning = w.room.stairs = true; } if (j.Has("go")) { var L = w.room.ways[w.area]; int n = Mathf.Clamp(j.I("go"), 0, L.Count - 1); w.wi = n; var a = L[n].p; var b = L[Mathf.Min(L.Count - 1, n + 1)].p; float q = (b - a).Ground.Yaw; w.hero.Reset(a + V3.up * 0.02f, q); w.cam.yaw = q; w.cam.Snap(); }
            if (j.Has("x")) w.hero.Reset(new V3(j.F("x"), j.F("y", y), j.F("z")), j.F("yaw") * Mt.D2R); if (j.Has("sea")) w.room.sea = j.F("sea"); if (j.Has("yaw")) { w.cam.yaw = j.F("cam", j.F("yaw")) * Mt.D2R; w.cam.Snap(); } if (j.Has("spawn")) w.Spawn(j.I("spawn"), new V3(j.F("sx"), j.F("sy", y), j.F("sz")));
        }
        /// <summary>おそい機械では、絵の細かさを少しずつ下げる。はやければ、もどす</summary>
        void Fit(bool now) { if (urp == null) return; float s = quality == 1 ? 1 : quality == 2 ? 0.8f : quality == 3 ? 0.62f : scale; if (Mathf.Abs(urp.renderScale - s) > 0.01f) urp.renderScale = s; if (now) { int m = quality == 3 ? 1 : 4; if (urp.msaaSampleCount != m) urp.msaaSampleCount = m; } }
        void Update() { if (!ready || manual) return; Adapt(Time.unscaledDeltaTime); Frame(Mathf.Min(Time.unscaledDeltaTime, 0.066f), true); }
        void Adapt(float dt)
        {
            fps = Mathf.Lerp(fps, 1 / Mathf.Max(dt, 1e-3f), 0.05f); if (quality != 0 || !started) return; adaptT += dt; quickT += dt; quickN++; if (quickT > 0.7f) { float v = quickN / quickT; quickT = 0; quickN = 0; if (v < 36 && scale > 0.56f) { if (++quickS >= 2) { quickS = 0; scale = Mathf.Max(0.55f, scale * Mathf.Clamp(Mathf.Sqrt(v / 56), 0.66f, 0.92f)); adaptT = 0; fps = 52; slowN = fastN = 0; Fit(false); return; } } else quickS = 0; }
            if (adaptT < 2.5f) return; adaptT = 0; if (fps < 46 && scale > 0.56f) { scale = Mathf.Max(0.55f, scale - 0.1f); fastN = 0; Fit(false); } else if (fps > 58.5f && scale < 1) { if (++fastN >= 5) { scale = Mathf.Min(1, scale + 0.08f); fastN = 0; Fit(false); } } else fastN = 0;
        }
        void Frame(float dt, bool draw)
        {
            time += dt; Host.Poll(key, dt); int pr = (int)key[5] | press; press = 0; float hd = 0, fd = 0; if (!paused)
            {
                int n = Mathf.Clamp(Mathf.CeilToInt(dt * 60 - 0.2f), 1, 4); float h = dt / n; for (int i = 0; i < n; i++) { var c = !started ? default : new Cmd { mx = key[0], my = key[1], cx = i == 0 ? key[2] : 0, cy = i == 0 ? key[3] : 0, cz = i == 0 ? key[4] : 0, press = i == 0 ? pr : 0, hold = (int)key[6] }; if (bot != null && started) c = bot.Act(w, h); w.Step(h, c); hd += w.heroDt; fd += w.foeDt; }
            }
            Events(); View(dt, hd, fd);
        }

        // ---- 出来事 ----
        void Out(string s) { if (sb.Length > 0) sb.Append(','); sb.Append(s); }
        void Flush() { if (sb.Length > 0) { Host.Say("[" + sb + "]"); sb.Length = 0; } }
        static string Q(string s) { return s == null ? "\"\"" : "\"" + s.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\""; }
        static string N(float v) { return v.ToString("0.###", CultureInfo.InvariantCulture); }
        float Pan(V3 p) { var v = Hero.U(p) - cam.transform.position; float l = v.magnitude; return l < 0.1f ? 0 : Mathf.Clamp(Vector3.Dot(v, cam.transform.right) / l, -1, 1); }
        /// <summary>ページへ：[名前, 字, 左右, 遠さ, a, i, j]</summary>
        void Events()
        {
            for (int i = 0; i < w.ev.Count; i++) { var e = w.ev[i]; if (e.k == E.Shake) { w.cam.Add(e.a); continue; } if (started || e.k == E.Step) fx.On(e, w); if (!started) continue; if (e.k == E.Clear) Out("[\"Clear\"," + w.level + "," + w.top + "," + N(w.clock) + "," + w.hurts + "," + w.freed + "," + N(w.best) + "," + w.mem + "]"); else Out("[" + Q(e.k.ToString()) + "," + Q(e.s) + "," + N(Pan(e.p)) + "," + N((Hero.U(e.p) - cam.transform.position).magnitude) + "," + N(e.a) + "," + e.i + "," + e.j + "]"); } w.ev.Clear(); Flush();
        }

        // ---- 絵 ----
        void View(float dt, float hd, float fd)
        {
            var h = w.hero; var c = w.cam; var t = w.twin; var eye = Hero.U(c.pos + c.Jolt); var at = Hero.U(c.look + c.Jolt * 0.6f); float fov = c.fov; room.wide = started ? 0 : 1; if (!started) { Title(out eye, out at); fov = 50; } if (camOver != null) { eye = new Vector3(camOver[0], camOver[1], camOver[2]); at = new Vector3(camOver[3], camOver[4], camOver[5]); fov = camOver[6]; }
            var fw = at - eye; if (fw.sqrMagnitude < 1e-6f) fw = Vector3.forward; cam.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(fw)); cam.fieldOfView = cam.aspect < 1.2f ? Mathf.Min(75, fov * 1.25f) : fov; room.Tick(dt, w, eye); float mo = room.Moon, dn = Mathf.SmoothStep(0, 1, room.Dawn);
            // 体の塗りの光は、カメラの左上の手前から（どの向きでも、原画の塗りに見える）
            { var f = fw; f.y = 0; f.Normalize(); var r = new Vector3(f.z, 0, -f.x); Look.light = (r * -0.42f + Vector3.up * 0.78f - f * 0.62f).normalized; }
            var wind = new V3(0.5f * Mathf.Sin(time * 0.7f) + 0.3f, 0, 0.4f * Mathf.Cos(time * 0.53f)) * (1 + 0.6f * Mathf.Clamp01(h.p.y / 100)); V3? look = null; if (started && w.gift <= 0 && (h.st == Rui.St.Free || h.st == Rui.St.Air)) { var f = c.locked ?? w.Nearest(h.p, 9); if (f != null) look = f.Mid + V3.up * 0.3f; } rui.Tick(h, paused ? 0 : hd, dt, look, wind); rui.Hiraku(eye, dt); rui.hero.gone = camOver != null ? 0 : Near(eye, h.p); float hurt = h.st == Rui.St.Hurt || h.st == Rui.St.Down ? Mathf.Clamp01(1 - h.t * 5) : 0;
            rui.hero.hot = new Color(1, 0.25f, 0.45f, 1) * (hurt * 0.6f) + new Color(0.35f, 0.65f, 1) * (mo * 0.10f); var amb = Color.Lerp(Color.Lerp(new Color(0.93f, 0.95f, 1.04f), new Color(0.80f, 0.90f, 1.12f), mo), new Color(1.05f, 0.985f, 0.985f), dn); rui.hero.ambient = amb;
            // もうひとりのルイ：すみれ色の影。手がとどくと、少しずつ、ルイの色にもどる
            bool tw = t.On && t.see > 0.01f; kg.hero.shown = tw; if (tw) { V3? lk = null; if (t.ph != Utsushi.Ph.Kneel && t.ph < Utsushi.Ph.Touch) lk = h.Mid + V3.up * 0.3f; kg.Tick(t.me, paused ? 0 : fd, dt, lk, wind); kg.Hiraku(eye, dt); var F = t.Foe; float k = t.ph >= Utsushi.Ph.Touch ? Mathf.Lerp(0.70f, 0.10f, Mathf.SmoothStep(0, 1, (t.t - 0.8f) / 5.2f)) : 0.74f; var q = new Color(0.115f, 0.055f, 0.265f, 1); q = Color.Lerp(q, new Color(0.75f, 0.55f, 1.15f, 1), F != null ? Mathf.Clamp01(F.flash) * 0.6f : 0); kg.hero.hot = new Color(q.r, q.g, q.b, Mathf.Max(k, F != null ? F.flash * 0.7f : 0)); kg.hero.ambient = Color.Lerp(new Color(0.86f, 0.80f, 1.10f), amb, 1 - k); kg.hero.gone = Mathf.Max(1 - t.see, camOver != null ? 0 : Near(eye, t.me.p)); }
            bool atk = h.st == Rui.St.Atk || h.st == Rui.St.Fall || h.st == Rui.St.Pull, atk2 = t.me.st == Rui.St.Atk || t.me.st == Rui.St.Fall || t.ph == Utsushi.Ph.Wind; edge = Mathf.Lerp(edge, atk ? 1 : 0, 1 - Mathf.Exp(-14 * dt)); edge2 = Mathf.Lerp(edge2, atk2 ? 1 : 0, 1 - Mathf.Exp(-14 * dt)); put = Mathf.MoveTowards(put, t.sheath || !started ? 1 : 0, dt * 0.9f); put2 = Mathf.MoveTowards(put2, t.ph >= Utsushi.Ph.Touch ? 1 : 0, dt * 0.8f);
            if (!Batch.mute) { float gk = w.GiftK; rui.Blades(w, Mathf.Max(Mathf.Max(rui.hero.gone, started ? put : 1), gk < 0 ? 0 : Mathf.SmoothStep(0, 1, (gk - 0.015f) / 0.08f)), edge * 0.7f + mo * 0.5f + (h.st == Rui.St.Pull ? 0.25f * h.Lv : 0)); if (tw) kg.Blades(w, Mathf.Max(kg.hero.gone, put2), edge2 * 0.6f); kage.Draw(w, dt, fd); } fx.Draw(w, cam, paused ? 0 : dt, paused ? 0 : hd, fd);
            Look.add = new Color(0.02f, 0.03f, 0.10f) * mo + new Color(0.0f, 0.02f, 0.07f) * room.Blue + new Color(0.02f, 0.10f, 0.26f) * Mathf.Clamp01(w.wet * 1.3f) + new Color(0.14f, 0.0f, 0.06f) * hurt + new Color(0.035f, 0.018f, 0.0f) * dn; Look.saturation = Mathf.Lerp(1, 0.80f, mo) * (w.over ? 0.45f : 1); Look.vignette = Mathf.Lerp(0.13f + 0.16f * mo, 0.06f, dn); Look.rimGlow = Color.Lerp(new Color(0.62f, 0.34f, 0.95f, 0.46f), new Color(1.0f, 0.70f, 0.55f, 0.50f), dn); Hud();
        }
        /// <summary>題の画面のカメラ：ルイの左うしろの低い所から、塔と月を見上げて、ゆっくりゆれる</summary>
        void Title(out Vector3 eye, out Vector3 at) { var o = RoomView.TITLE; float a = 0.20f + 0.05f * Mathf.Sin(time * 0.10f); var f = new Vector3(Mathf.Sin(a), 0, Mathf.Cos(a)); var r = new Vector3(f.z, 0, -f.x); float wd = Mathf.Clamp01((cam.aspect - 0.45f) / 0.95f), sd = Mathf.Lerp(0.20f, 0.88f, wd), bk = Mathf.Lerp(4.3f, 3.5f, wd); eye = o - f * bk + r * sd + Vector3.up * (0.66f + 0.05f * Mathf.Sin(time * 0.23f)); at = eye + f * 10 + r * sd + Vector3.up * Mathf.Lerp(3.4f, 2.62f, wd); }
        static float Near(Vector3 eye, V3 p) { var d = eye - (Hero.U(p) + Vector3.up); return Mathf.Clamp01((0.75f - new Vector2(d.x, d.z).magnitude) / 0.35f) * (Mathf.Abs(d.y) < 1 ? 1 : 0); }
        void Hud()
        {
            var h = w.hero; hud[0] = h.hp; hud[1] = h.max; hud[2] = w.rank; hud[3] = w.moon / World.MOON; hud[4] = w.area + 1; hud[5] = World.AREAS; hud[22] = w.blue; hud[23] = w.blueT / w.BLUE; hud[29] = h.p.y; hud[30] = w.tide > 0 && w.tide < 3 ? w.room.sea : -1; hud[31] = w.twin.ph >= Utsushi.Ph.Stand ? 1 : 0; hud[24] = w.area; hud[25] = w.sc; hud[26] = w.mem; hud[27] = w.wet; hud[6] = w.alive; hud[7] = w.clock; hud[8] = started ? 1 : 0; hud[9] = w.over ? 1 : w.clear ? 2 : 0; hud[10] = w.clearT; hud[11] = fps; hud[12] = urp != null ? urp.renderScale : 1; hud[13] = -1; hud[14] = 0; for (int i = 0; i < w.f.Length; i++) { var o = w.f[i]; if (!o.Gone && o.k.big && !(o.k.twin && w.twin.ph >= Utsushi.Ph.Stand)) { hud[28] = o.k.twin ? 2 : o.k.guard ? 1 : 0; hud[13] = o.hp / o.k.hp; hud[14] = o.broken > 0 || o.k.poise <= 0 ? 0 : o.poise / o.k.poise; } }
            // ねらっている相手のしるしと、画面の外から打とうとしている影の向き
            hud[15] = 0; if (w.cam.locked != null) { var v = cam.WorldToViewportPoint(Hero.U(w.cam.locked.Mid)); if (v.z > 0) { hud[15] = 1; hud[16] = v.x; hud[17] = v.y; } } hud[18] = hud[19] = 0; foreach (var o in w.f) if (o.on && o.st == Foe.St.Wind) { var v = cam.WorldToViewportPoint(Hero.U(o.Mid)); if (v.z < 0) hud[19] = 1; else if (v.x < 0) hud[18] = -1; else if (v.x > 1) hud[18] = 1; } hud[20] = w.level; hud[21] = w.freed; hud[32] = h.form; hud[33] = h.forms; hud[34] = h.st == Rui.St.Pull ? h.Lv + 1 : 0; hud[35] = w.wa[0].on ? 1 : 0; hud[36] = w.GiftK; hud[37] = h.form == 1 && w.mark.any ? 1 : 0; Host.Hud(hud);
        }
    }
}
