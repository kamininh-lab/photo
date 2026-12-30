using System.Collections.Generic;
using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering.Universal;

namespace Tsuru
{
    /// <summary>はじまり。場面にはこの部品だけを置き、ほかの物は、動きだしてから全部ここで作る</summary>
    public sealed class Boot : MonoBehaviour
    {
        public Camera cam; public Shader[] shaders; public TextAsset[] packs; public static Boot I;
        public World w; public StageView stage; public CrowdView crowd; public Fx fx; public Doll chi, wata; readonly BossView boss = new BossView(); readonly float[] key = new float[12], hud = new float[32]; readonly StringBuilder sb = new StringBuilder(4096); RigDef rig; ClipSet clips; bool ready, paused, started; float time, fps = 60, look01; int press; string loading; float adaptT, quickT, scale = 1; int slowN, fastN, quickN, quickS; public float quality = 0; Texture2D castle; readonly int[] hand = { 3, 7, 11 }, handL = { 3 }; Color flashCol; int hitN, bigN, ferryN; float panSum; bool sankoOn; UniversalRenderPipelineAsset urp; public bool manual; int holdFrames;
        Shader Sh(string n) { foreach (var s in shaders) if (s != null && s.name == n) return s; return Shader.Find(n); }
        static Texture2D Pic(string name, bool mip = true) { var t = new Texture2D(2, 2, TextureFormat.RGBA32, mip) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave }; var raw = Host.Pack(name.Substring(0, name.LastIndexOf('.')) + ".rgba"); if (raw != null && raw.Length > 8) { int w = System.BitConverter.ToInt32(raw, 0), h = System.BitConverter.ToInt32(raw, 4); t.Reinitialize(w, h, TextureFormat.RGBA32, mip); t.SetPixelData(raw, 0, 8); t.Apply(mip, true); return t; } var b = Host.Pack(name); if (b == null) { Debug.LogWarning("絵がありません " + name); return t; } t.LoadImage(b, true); return t; }

        void Start()
        {
            I = this; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; urp = UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset; gameObject.name = "Web"; if (cam == null) cam = Camera.main; cam.clearFlags = CameraClearFlags.SolidColor; cam.nearClipPlane = 0.12f; cam.farClipPlane = 420; cam.backgroundColor = Color.black; Application.runInBackground = true;
            rig = new RigDef(new Pack(Host.Pack("rig.tpk")).head); clips = new ClipSet(new Pack(Host.Pack("clips.tpk")), rig); w = new World(clips); castle = Pic("castle.png"); stage = new StageView(Sh("Tsuru/Stage"), castle); crowd = new CrowdView(new Pack(Host.Pack("crowd.tpk")), Sh("Tsuru/Crowd"), Pic("crowd.png")); fx = new Fx(Sh("Tsuru/Fx"), new Pack(Host.Pack("fx.tpk")), Pic("fx.png"), Pic("paper.png")) { crowd = crowd, stage = stage, ground = p => w.field.Height(p.x, p.z) };
            chi = new Doll(0, Host.Pack("chizuru.bytes"), Sh("Tsuru/Hero"), rig, clips); var wb = Host.Pack("watashi.bytes"); wm = wb != null; wata = new Doll(1, wb ?? Host.Pack("chizuru.bytes"), Sh("Tsuru/Hero"), rig, clips); wata.hero.shown = false; if (wm) { wata.maskAt = new V3(0, 0.100f, 0.205f); wata.maskHalf = 0.098f; wata.maskLen = 0.330f; } w.dir.Script(Encoding.UTF8.GetString(Host.Pack("story.txt"))); ready = true; Out("[\"ready\"]"); Host.Say("[" + sb + "]"); sb.Length = 0;
        }

        // ---- ページから ----
        public void Call(string s)
        {
            var j = Js.Parse(s); switch (j.S("k"))
            {
                case "start": w.level = j.I("level"); started = true; paused = false; if (j.S("save").Length > 0) w.dir.Resume(j.S("save")); else w.dir.Begin(); break;
                case "stop": started = false; break;
                case "retry": fx.Clear(); crowd.cranes.Clear(); w.dir.Retry(); break;
                case "pause": paused = j.B("on"); break;
                case "next": press |= Cmd.NEXT; break;
                case "skip": press |= Cmd.SKIP; break;
                case "answer": w.dir.Answer(j.I("i")); break;
                case "hold": w.dir.holdNow = j.F("v"); break;
                case "size": SizeTo(j.I("w"), j.I("h")); break;
                case "quality": quality = j.F("v"); Fit(true); break;
                case "manual": manual = j.B("on"); break;
                case "hide": cam.enabled = !j.B("on"); break;      // 結びの絵のうしろでは、3D を描かない
                case "soft": w.cam.soft = j.F("v", 1); break;
                case "cam": w.cam.speed = j.F("v", 1); break;
                case "step": { int n = j.I("n", 1); float dt = j.F("dt", 1 / 60f); bool q = j.B("quiet"); for (int i = 0; i < n; i++) { Batch.mute = q || i < n - 1; Frame(dt, true); } Batch.mute = false; break; }
                case "cheat": Cheat(j); break;
                case "bot": bot = j.I("skill", -1) < 0 ? null : new Bot(j.I("skill"), (uint)j.I("seed", 7)); break;
                case "state": State(); break;
            }
        }
        Bot bot;
        /// <summary>検査用：いまの様子を、ページへ返す</summary>
        void State() { var h = w.hero; int n = 0, tri = 0; foreach (var o in w.crowd.f) if (o.on) n++; Out("[\"state\"," + Q(w.dir.area) + "," + w.dir.pc + "," + Q(w.dir.Now) + "," + N(h.p.x) + "," + N(h.p.y) + "," + N(h.p.z) + "," + N(h.yaw) + "," + Q(h.st.ToString()) + "," + Q(h.clip) + "," + n + "," + w.count + "," + N(h.hp) + "," + Q(w.rival.on ? w.rival.st.ToString() : "") + "," + N(w.rival.p.x) + "," + N(w.rival.p.y) + "," + N(w.rival.p.z) + "," + N(w.clock) + "," + tri + "]"); Host.Say("[" + sb + "]"); sb.Length = 0; }
        void Cheat(Js j) { if (j.Has("hp")) w.hero.hp = j.F("hp"); if (j.Has("cards")) { w.hero.cards = j.I("cards"); w.hero.gauge = 0; } if (j.Has("count")) w.count = j.I("count"); if (j.Has("x")) { w.hero.p = new V3(j.F("x"), 0, j.F("z")); w.hero.p.y = w.field.Height(w.hero.p); w.hero.yaw = j.F("yaw") * Mt.D2R; w.cam.Behind(); } if (j.Has("clear")) w.crowd.FerryAll(-1); if (j.Has("spawn")) { int k = Kind.Find(j.S("spawn")), n = j.I("n", 10); for (int i = 0; i < n; i++) { var p = w.hero.p + V3.Dir(i * 2.4f) * (2.5f + i * 0.11f); w.field.Push(ref p, 0.5f); w.crowd.Add(k, p, 0, 99); } } }
        void SizeTo(int W, int H) { if (W > 0 && H > 0 && (Screen.width != W || Screen.height != H)) Screen.SetResolution(W, H, false); }
        /// <summary>おそい機械では、絵の細かさを少しずつ下げる。はやければ、もどす</summary>
        void Fit(bool now) { if (urp == null) return; float s = quality == 1 ? 1 : quality == 2 ? 0.8f : quality == 3 ? 0.62f : scale; if (Mathf.Abs(urp.renderScale - s) > 0.01f) urp.renderScale = s; if (now) { int m = quality == 3 ? 1 : 4; if (urp.msaaSampleCount != m) urp.msaaSampleCount = m; } }

        void Update() { if (!ready || manual) return; float dt = Mathf.Min(Time.unscaledDeltaTime, 0.066f); Adapt(Time.unscaledDeltaTime); Frame(dt, true); }
        void Adapt(float dt)
        {
            fps = Mathf.Lerp(fps, 1 / Mathf.Max(dt, 1e-3f), 0.05f); if (quality != 0 || !started || !cam.enabled) return; adaptT += dt; quickT += dt; quickN++;
            // とても遅いときは、待たずに、いちどに下げる（0.7 秒を 2 回つづけて見てから）
            if (quickT > 0.7f) { float v = quickN / quickT; quickT = 0; quickN = 0; if (v < 36 && scale > 0.56f) { if (++quickS >= 2) { quickS = 0; scale = Mathf.Max(0.55f, scale * Mathf.Clamp(Mathf.Sqrt(v / 56), 0.66f, 0.92f)); adaptT = 0; fps = 52; slowN = fastN = 0; Fit(false); return; } } else quickS = 0; }
            if (adaptT < 2.5f) return; adaptT = 0; if (fps < 46 && scale > 0.56f) { if (++slowN >= 1) { scale = Mathf.Max(0.55f, scale - 0.1f); slowN = 0; fastN = 0; Fit(false); } } else if (fps > 58.5f && scale < 1) { if (++fastN >= 5) { scale = Mathf.Min(1, scale + 0.08f); fastN = 0; Fit(false); } } else { fastN = 0; }
        }

        void Frame(float dt, bool draw)
        {
            time += dt; Host.Poll(key, dt); int pr = (int)key[5] | press; press = 0; float hd = 0, fd = 0; if (started && !paused)
            {
                int n = Mathf.Clamp(Mathf.CeilToInt(dt * 60 - 0.2f), 1, 4); float h = dt / n; for (int i = 0; i < n; i++) { var c = new Cmd { mx = key[0], my = key[1], cx = i == 0 ? key[2] : 0, cy = i == 0 ? key[3] : 0, cz = i == 0 ? key[4] : 0, press = i == 0 ? pr : 0, hold = (int)key[6] }; if (bot != null) c = bot.Act(w, h); w.Step(h, c); hd += w.heroDt; fd += w.foeDt; }
            }
            Events(); if (loading != null) Enter(); if (!draw) { w.ev.Clear(); return; } View(dt, hd, fd);
        }

        // ---- 出来事 ----
        void Out(string s) { if (sb.Length > 0) sb.Append(','); sb.Append(s); }
        static string Q(string s) { return s == null ? "\"\"" : "\"" + s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\n", "\\n") + "\""; }
        static string N(float v) { return v.ToString("0.###", CultureInfo.InvariantCulture); }
        float Pan(V3 p) { var v = Hero.U(p) - cam.transform.position; float l = v.magnitude; return l < 0.1f ? 0 : Mathf.Clamp(Vector3.Dot(v, cam.transform.right) / l, -1, 1); }
        void Events()
        {
            hitN = bigN = ferryN = 0; panSum = 0; for (int i = 0; i < w.ev.Count; i++)
            {
                var e = w.ev[i]; switch (e.k)
                {
                    case E.Shake: w.cam.Add(e.a); break;
                    case E.Area: loading = e.s; Out("[\"area\"," + Q(e.s) + "]"); break;
                    case E.Prop: stage.Set(e.s, e.t, e.a); Out("[\"prop\"," + Q(e.s) + "," + Q(e.t) + "]"); break;
                    case E.Bars: stage.Bars(w.field); Out("[\"bars\"," + Q(e.s) + "," + e.i + "]"); break;
                    case E.Hit: hitN++; if (e.b > 25) bigN++; panSum += Pan(e.p); break;
                    case E.Ferry: ferryN++; break;
                    case E.Count: if (e.j < 0) Out("[\"count\"]"); break;
                    case E.Say: case E.Ask: case E.Voice: case E.Boss: case E.Check: case E.Tip: case E.Letter: case E.Title: case E.Goal: case E.Music: case E.Snd: case E.Fade: case E.Card: case E.Lose: case E.Combo: case E.Memory: case E.Fail: Out("[" + Q(e.k.ToString()) + "," + Q(e.s) + "," + Q(e.t) + "," + N(e.a) + "," + N(e.b) + "," + e.i + "," + e.j + "]"); break;
                    case E.Clear: Out("[\"Clear\"," + w.count + "," + N(w.clock) + "," + w.hurts + "," + w.fails + "," + w.hero.bestCombo + "," + w.yakus + "," + w.memories + "," + w.level + "]"); break;
                    case E.Hush: Out("[\"Hush\"]"); break; case E.Bell: Out("[\"Bell\"]"); break;
                    case E.Rise: case E.Down: case E.Unmark: break;
                    default: Out("[" + Q(e.k.ToString()) + "," + Q(e.s) + ",\"\"," + N(Pan(e.p)) + "," + N((Hero.U(e.p) - cam.transform.position).magnitude) + "," + e.i + "," + e.j + "]"); break;
                }
                if (e.k == E.Sanko) sankoOn = true; if (e.k == E.SankoHit) { sankoOn = false; } if (e.k == E.Check) { Out("[\"save\"," + Q(w.dir.Save()) + "]"); } fx.On(e, w);
            }
            if (hitN > 0) Out("[\"hits\"," + hitN + "," + bigN + "," + N(panSum / hitN) + "]"); if (ferryN > 0) Out("[\"ferry\"," + ferryN + "]"); w.ev.Clear(); if (sb.Length > 0) { Host.Say("[" + sb + "]"); sb.Length = 0; }
        }
        void Enter()
        {
            var b = Host.Pack("area_" + loading + ".tpk"); if (b == null) return; var loading2 = loading; loading = null; var p = new Pack(b); w.Enter(new Field(p)); fx.slope = loading2 == "yane"; fx.land = w.field.Sd; stage.Load(p); stage.Bars(w.field); boss.Bind(stage); fx.Clear(); crowd.cranes.Clear(); fx.air = p.head.S("air"); fx.fires.Clear(); { var fl = p.head["fires"]; for (int i = 0; fl != null && i < fl.Count; i++) fx.fires.Add(new Vector4(fl[i][0].Num, fl[i][1].Num, fl[i][2].Num, fl[i][3].Num)); } var c = p.head["cam"]; w.cam.baseD = c.F("d", 5.6f); w.cam.baseP = c.F("p", 0.24f); w.cam.baseF = c.F("f", 48); w.dir.areaReady = true; System.GC.Collect(); Out("[\"entered\"," + Q(w.dir.area) + "]");
        }

        // ---- 絵 ----
        void View(float dt, float hd, float fd)
        {
            var h = w.hero; var c = w.cam; var eye = Hero.U(c.pos + c.Jolt); float live = started && !paused ? dt : 0; stage.Tick(dt, live, Hero.U(h.p), eye); var fw = Hero.U(c.look + c.Jolt * 0.6f) - eye; if (fw.sqrMagnitude < 1e-6f) fw = Vector3.forward; cam.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(fw)); float asp = cam.aspect; cam.fieldOfView = asp < 1.2f ? Mathf.Min(75, c.fov * 1.25f) : c.fov; if (camOver != null && camOver.Length > 6) { eye = new Vector3(camOver[0], camOver[1], camOver[2]); cam.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(new Vector3(camOver[3], camOver[4], camOver[5]) - eye)); cam.fieldOfView = camOver[6]; }
            { var bg = stage.Fog; cam.backgroundColor = new Color(bg.r * 0.45f, bg.g * 0.45f, bg.b * 0.45f, 1); }
            { bool see = !c.cine && camOver == null && started; Shader.SetGlobalVector("_CutP", new Vector4(c.cutN.x, 0, c.cutN.z, c.cutW)); Shader.SetGlobalVector("_CutS", new Vector4(see ? c.cutK : 0, c.foot, 0, 0)); Shader.SetGlobalVector("_Thru", new Vector4(h.p.x, h.p.y + 1.0f, h.p.z, see ? 1 : 0)); }
            V3? look = null; if (h.st == Chi.St.Free || h.st == Chi.St.Scene) { if (w.rival.on && w.rival.veil < 0.5f) look = w.rival.p + V3.up * 1.35f; else if (h.st == Chi.St.Free) { var f = w.crowd.Nearest(h.p, 9, false); if (f != null) look = f.Mid + V3.up * 0.5f; } } var wind = new V3(0.5f * Mathf.Sin(time * 0.7f) + 0.3f, 0, 0.4f * Mathf.Cos(time * 0.53f)); chi.Tick(h.clip, h.n, h.rate, h.fade, h.p, h.yaw, started && !paused ? hd : dt * 0.6f, dt, look, wind); var pr = stage.Probe(Hero.U(h.p)); chi.hero.ambient = Tint(pr); float hurt = h.st == Chi.St.Hurt || h.st == Chi.St.Down ? Mathf.Clamp01(1 - h.t * 5) : 0; chi.hero.hot = new Color(1, 0.25f, 0.2f, 1) * hurt * 0.7f + (h.slowed > 0 ? new Color(0.25f, 0.08f, 0.5f) * 0.35f : Color.clear); chi.hero.shown = !hideChi;
            var r = w.rival; wata.hero.shown = r.on && r.veil < 0.98f; if (r.on) { wata.veil = r.veil; wata.Tick(r.clip, r.n, r.rate, r.fade, r.p, r.yaw, started && !paused ? fd : dt * 0.6f, dt, r.st == Rival.St.Stand || r.st == Rival.St.Scene ? h.p + V3.up * 1.3f : (V3?)null, wind); wata.hero.ambient = Tint(stage.Probe(Hero.U(r.p))); wata.hero.hot = new Color(1, 0.8f, 0.6f) * (r.flash * 0.5f) + new Color(1, 0.78f, 0.45f) * (r.glow * 0.55f); }
            { var kai = stage.Find("kai"); if (kai != null) { if (h.clip == "kogu") { chi.Oar(kai); kaiOn = true; } else if (kaiOn) { kaiOn = false; stage.Rest("kai"); } } }
            chi.hero.gone = Near(eye, h.p); boss.Tick(w, dt); crowd.Fly(dt, time); crowd.light = new Vector4(Look.light.x, Look.light.y, Look.light.z, 0); crowd.rim = Look.rim * 0.55f; crowd.Draw(w, stage, cam, dt, time); fx.Hands = b => { if (h.armed && !hideChi) { if (h.cards > 0) for (int i = 0; i < 3; i++) hand[i] = i < h.cards ? (i == 0 ? 0 : i == 1 ? 32 : 16) : 3 + i * 4; else { hand[0] = 3; hand[1] = 7; hand[2] = 11; } if (Holds(h.clip)) chi.Hand(fx, b, 0, hand, 0.12f * h.cards); } if (wata.hero.shown && r.mask > 0 && wm) { var am = wata.hero.ambient; wata.Mask(b, fx.T(r.mask > 1 ? "men0" : "men1"), new Color(Mathf.Min(1, am.r), Mathf.Min(1, am.g), Mathf.Min(1, am.b), 1 - r.veil * 0.9f), dt, time); } }; fx.Draw(w, cam, dt, started && !paused ? Mathf.Max(hd, dt * 0.25f) : dt);
            // 画面全体の色
            float sk = h.st == Chi.St.Sanko ? Mathf.Clamp01(h.t * 3) * (h.t < 2.5f ? 1 : Mathf.Clamp01(3.4f - h.t)) : 0; float mo = Mathf.Clamp01(w.moon), sl = Mathf.Clamp01(w.slow * 2); Look.add = new Color(0.01f, 0.03f, 0.08f) * (mo * 1.2f + sl * 0.7f) + new Color(0.05f, 0.02f, 0.0f) * sk; Look.saturation = Mathf.Lerp(1, 0.78f, Mathf.Max(mo * 0.6f, sl * 0.5f)); Look.flash = Color.Lerp(Look.flash, Color.clear, 1 - Mathf.Exp(-9 * dt)); Hud();
        }
        /// <summary>写すときだけの、決めうちのカメラ（目 xyz, 見る所 xyz, 広さ）</summary>
        [System.NonSerialized] public float[] camOver; [System.NonSerialized] public bool hideChi; bool kaiOn, wm; static bool Holds(string c) { switch (c) { case "matsu": case "hashiri": case "kakeru": case "n1": case "n2": case "n3": case "n4": case "n5": case "c1": case "c2": case "c3": case "c4": case "c5": case "c6": case "kawashi": case "mai": case "yaku": case "chaku": return true; } return false; }
        static float Near(Vector3 eye, V3 p) { var d = eye - (Hero.U(p) + Vector3.up * 1.0f); return Mathf.Clamp01((0.75f - new Vector2(d.x, d.z).magnitude) / 0.35f) * (Mathf.Abs(d.y) < 1 ? 1 : 0); }
        static Color Tint(Color p) { float m = Mathf.Max(p.r, Mathf.Max(p.g, p.b)); if (m < 1e-3f) return new Color(0.6f, 0.6f, 0.7f); float k = Mathf.Clamp(m, 0.62f, 1.12f); return new Color(Mathf.Lerp(k, p.r / m * k, 0.72f), Mathf.Lerp(k, p.g / m * k, 0.72f), Mathf.Lerp(k, p.b / m * k, 0.72f), 1); }
        void Hud()
        {
            var h = w.hero; hud[0] = h.hp; hud[1] = h.max; hud[2] = h.gauge; hud[3] = h.Need; hud[4] = h.cards; hud[5] = h.koi; hud[6] = h.combo; hud[7] = h.comboT; hud[8] = w.count; hud[9] = w.rusui.fight ? w.rusui.hp / w.rusui.max : w.rival.fight ? w.rival.hp / w.rival.max : -1; hud[10] = w.rusui.fight ? 2 : w.rival.fight ? 1 : 0; var p = cam.WorldToViewportPoint(Hero.U(h.p) + Vector3.up * 1.2f); hud[11] = p.x; hud[12] = p.y; hud[13] = (w.dir.frozen ? 1 : 0) | (w.dir.talking ? 2 : 0) | (w.dir.dead ? 4 : 0) | (h.calm ? 8 : 0) | (w.darkOn ? 16 : 0) | (started ? 32 : 0) | (w.cam.cine ? 64 : 0); hud[14] = w.slow; hud[15] = w.moon; hud[16] = w.clock; hud[17] = w.hurts; hud[19] = fps; hud[20] = urp != null ? urp.renderScale : 1; hud[21] = w.crowd.alive; hud[22] = crowd.drawn; hud[23] = w.rival.fight ? w.rival.poise / w.rival.poiseMax : 0; hud[24] = h.slowed; hud[25] = w.darkOn ? h.p.z - w.dark : 99; hud[26] = h.st == Chi.St.Sanko ? h.t : -1; hud[27] = (float)w.dir.pc;
            // 画面の外から打とうとしている霊の向き（−1 左、1 右、0 なし）
            float side = 0, back = 0; foreach (var o in w.crowd.f) if (o.on && o.st == Foe.St.Wind) { var q = cam.WorldToViewportPoint(Hero.U(o.p) + Vector3.up); if (q.z < 0) { back = 1; } else if (q.x < 0) side = -1; else if (q.x > 1) side = 1; } hud[28] = side; hud[29] = back; hud[18] = -1; w.dir.Way(); if (w.dir.wayK > 0) { var v = cam.WorldToViewportPoint(Hero.U(w.dir.way) + Vector3.up * 1.2f); if (v.z < 0.1f) { var c = new Vector2(0.5f - v.x, 0.5f - v.y); c = c.sqrMagnitude < 1e-4f ? new Vector2(0, -3) : c.normalized * 3; v.x = 0.5f + c.x; v.y = 0.5f + c.y; } hud[18] = (w.dir.way - h.p).Flat + (w.dir.wayK == 2 ? 1000 : 0); hud[30] = v.x; hud[31] = v.y; } Host.Hud(hud);
        }
    }
}
