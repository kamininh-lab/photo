using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering.Universal;

namespace Saiten
{
    /// <summary>
    /// はじまり。場面にはこの部品だけを置き、ほかの物は、動きだしてから全部ここで作る。
    /// 決まりと絵は Butai（舞台）が持つ。ここは、ページとのやりとり、操作の受けとり、絵の細かさの加減だけ
    /// </summary>
    public sealed class Boot : MonoBehaviour
    {
        /// <summary>操作の印。ページの input.js の BIT と同じ</summary>
        public const int TOBU = 1, TSUKU = 2, NAGE = 4, UKE = 8, NIGI = 16, ME = 32, SENAKA = 64;
        public Camera cam; public Shader[] shaders; public static Boot I; public Butai b; readonly float[] key = new float[12], hud = new float[56]; readonly StringBuilder sb = new StringBuilder(4096); bool ready, paused, started; readonly Hodo hodo = new Hodo(); int press; public float quality; UniversalRenderPipelineAsset urp; public bool manual; [System.NonSerialized] public float[] camOver; Asobi bot;
        public Shader Sh(string n) { foreach (var s in shaders) if (s != null && s.name == n) return s; return Shader.Find(n); }
        public static Texture2D Pic(string name) { var t = new Texture2D(2, 2, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave }; var q = Host.Pack(name); if (q == null) { Debug.LogWarning("絵がありません " + name); return t; } t.LoadImage(q, true); return t; }

        void Start()
        {
            I = this; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; urp = UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset; gameObject.name = "Web"; if (cam == null) cam = Camera.main; cam.clearFlags = CameraClearFlags.SolidColor; cam.nearClipPlane = 0.12f; cam.farClipPlane = 3000; cam.backgroundColor = new Color(0.03f, 0.05f, 0.16f); Application.runInBackground = true;
            b = new Butai(Sh, Pic); b.ex.Dai(); ready = true; Out("[\"ready\"]"); Flush();
        }

        // ---------- ページから ----------
        public void Call(string s)
        {
            if (b == null) return; var j = Js.Parse(s); var w = b.w; switch (j.S("k"))
            {
                case "start":
                {
                    int dan = Mathf.Clamp(j.I("dan"), 0, 7); bool keep = j.B("keep"); if (!keep) { w.ex.moto = -1; w.nanido = Mathf.Clamp(j.I("level", 1), 0, 2); var r = j["rec"]; w.ex.Kiroku(r.F("t"), r.I("o"), r.I("r"), r.I("u"), r.S("a").Split(',')); w.nageta = 0; }
                    else if (j.B("amaku") && w.nanido != 0) { if (w.ex.moto < 0) w.ex.moto = w.nanido; w.nanido = 0; }
                    w.ex.Hajime(dan); started = true; paused = false; break;
                }
                case "title": started = false; paused = false; bot = null; w.ex.Dai(); break;
                case "pause": paused = j.B("on"); break;
                case "skip": w.ex.skip = true; break;
                case "size": { int W = j.I("w"), H = j.I("h"); if (W > 0 && H > 0 && (Screen.width != W || Screen.height != H)) Screen.SetResolution(W, H, false); break; }
                case "quality": quality = j.F("v"); hodo.Reset(); Fit(true); break;
                case "hz": hodo.Jougen(j.F("v")); break;
                case "eye": w.kame.jidou = j.B("auto", true); w.kame.yureK = j.F("yure"); break;
                case "manual": manual = j.B("on"); break;
                case "step": { int n = j.I("n", 1); float dt = j.F("dt", 1 / 60f); bool q = j.B("quiet"); for (int i = 0; i < n; i++) { Batch.mute = q || i < n - 1; Frame(dt); } Batch.mute = false; break; }
                case "bot": bot = j.B("on", true) ? new Asobi(w) { tobasu = j.B("skip") } : null; break;
                case "cam": { var a = j["v"]; if (a.Count < 7) { camOver = null; break; } camOver = a.Floats; break; }
                case "cheat": if (j.Has("yoyu")) w.yoyu = j.I("yoyu"); if (j.Has("make")) w.ex.Make(j.S("make")); if (j.Has("aku")) w.o.aku = j.F("aku"); break;
                case "state": { var o = w.o; Out("[\"state\"," + N(o.p.x) + "," + N(o.p.y) + "," + N(o.p.z) + "," + Q(o.j.ToString()) + "," + w.ex.dan + "," + w.yoyu + "," + Q(w.u.waza.ToString()) + "," + N(w.time) + "," + N(hodo.fps) + "," + N(urp != null ? urp.renderScale : 1) + "," + w.tai.Ikiteru + "," + Q(bot != null ? bot.nani : "") + "," + (bot != null && bot.dame ? 1 : 0) + "]"); Flush(); break; }
            }
        }

        // ---------- 細かさ ----------
        /// <summary>おそい機械では、絵の細かさを自分で下げる。下げてもむだなら、もどす（決め方は Hodo）</summary>
        void Fit(bool now) { if (urp == null) return; float s = quality == 1 ? 1 : quality == 2 ? 0.8f : quality == 3 ? 0.62f : hodo.s; if (Mathf.Abs(urp.renderScale - s) > 0.01f) urp.renderScale = s; if (now) { int m = quality == 3 ? 1 : 4; if (urp.msaaSampleCount != m) urp.msaaSampleCount = m; } }
        void Update() { if (!ready || manual) return; if (hodo.Tick(Time.unscaledDeltaTime, quality == 0 && started && !paused)) Fit(false); Frame(Mathf.Min(Time.unscaledDeltaTime, 0.066f)); }

        // ---------- 1 コマ ----------
        void Frame(float dt)
        {
            Host.Poll(key, dt); var w = b.w; int pr = (int)key[5] | press, hd = (int)key[6]; press = 0;
#if UNITY_EDITOR
            Hashira(ref pr);
#endif
            if (!paused)
            {
                if ((pr & SENAKA) != 0) w.kame.Senaka(); if (key[4] != 0) w.kame.zoom = Mathf.Clamp(w.kame.zoom * (1 + key[4]), 0.70f, 1.6f); int n = Mathf.Clamp(Mathf.CeilToInt(dt * 60 - 0.2f), 1, 4); float h = dt / n; for (int i = 0; i < n; i++)
                {
                    var t = new Te(); if (started && w.ex.makeT <= 0) { t.x = key[0]; t.y = key[1]; int p = i == 0 ? pr : 0, q = hd | p; t.tobu = (q & TOBU) != 0; t.tobuJ = (p & TOBU) != 0; t.tsuku = (q & TSUKU) != 0; t.tsukuJ = (p & TSUKU) != 0; t.nage = (q & NAGE) != 0; t.nageJ = (p & NAGE) != 0; t.uke = (q & UKE) != 0; t.ukeJ = (p & UKE) != 0; t.nigi = (q & NIGI) != 0; t.nigiJ = (p & NIGI) != 0; t.me = (q & ME) != 0; t.meJ = (p & ME) != 0; if (bot != null) t = bot.Tick(h); }
                    b.Tick(ref t, i == 0 ? key[2] : 0, i == 0 ? key[3] : 0, h);
                }
            }
            if (camOver != null) { var k = w.kame; V3 p0 = k.pos, l0 = k.look; float f0 = k.fov; k.pos = new V3(camOver[0], camOver[1], camOver[2]); k.look = new V3(camOver[3], camOver[4], camOver[5]); k.fov = camOver[6]; b.Miru(cam, paused ? 0 : dt); k.pos = p0; k.look = l0; k.fov = f0; } else b.Miru(cam, paused ? 0 : dt);
            Dasu(); Hud();
        }

        // ---------- ページへ ----------
        void Out(string s) { if (sb.Length > 0) sb.Append(','); sb.Append(s); }
        void Flush() { if (sb.Length > 0) { Host.Say("[" + sb + "]"); sb.Length = 0; } }
        static string Q(string s) { return s == null ? "\"\"" : "\"" + s.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\""; }
        static string N(float v) { return float.IsNaN(v) || float.IsInfinity(v) ? "0" : v.ToString("0.###", CultureInfo.InvariantCulture); }
        /// <summary>台本の便り（{ k:… }）と、起きた事（[名前, 左右 -1〜1, 遠さ, 強さ, 番号]）を、1 つの列にして送る</summary>
        void Dasu()
        {
            var w = b.w; foreach (var d in w.dayori) { Out(d);
#if UNITY_EDITOR
                Kiku(d);
#endif
            } w.dayori.Clear(); if (started) foreach (var e in b.oto) { var v = KyoView.U(e.p) - cam.transform.position; float l = v.magnitude; Out("[" + Q(e.k) + "," + N(l < 0.1f ? 0 : Mathf.Clamp(Vector3.Dot(v, cam.transform.right) / l, -1, 1)) + "," + N(l) + "," + N(e.v) + "," + e.i + "]"); } b.oto.Clear(); Flush();
        }
        /// <summary>世界の点が、画面のどこか。後ろなら、向こう側へ折り返し、はしへ寄せる</summary>
        void Doko(V3 p, int at) { var v = cam.WorldToViewportPoint(KyoView.U(p)); float x = v.x, y = 1 - v.y; bool ura = v.z < 0; if (ura) { x = 1 - x; y = 1 - y; float m = Mathf.Max(Mathf.Abs(x - 0.5f), Mathf.Abs(y - 0.5f), 1e-3f); x = 0.5f + (x - 0.5f) / m; y = 0.5f + (y - 0.5f) / m; } hud[at] = x; hud[at + 1] = y; hud[at + 2] = ura || x < 0 || x > 1 || y < 0 || y > 1 ? 1 : 0; }
        void Hud()
        {
            var w = b.w; var o = w.o; var c = w.c; var ex = w.ex; hud[0] = started ? 1 : 0; hud[1] = ex.dan; hud[2] = w.yoyu; hud[3] = w.yoyuMax; hud[4] = o.aku; hud[5] = o.j == Otoko.J.Noboru ? 1 : 0; Doko(o.p + V3.up * 1.15f, 6); for (int i = 0; i < 3; i++) hud[9 + i] = (int)c.hon[i].s;
            hud[12] = c.aru && !w.bamen && w.buki ? 1 : 0; if (c.aru) { Doko(c.neraiP, 13); hud[16] = (int)c.nerai.m; } hud[17] = w.bamen ? 1 : 0; hud[18] = ex.makeT; hud[19] = w.sukui ? 1 : w.Modoreru ? 2 : 0; hud[20] = w.sukui ? w.sukuiT : w.maeT; hud[21] = 0; if (ex.mato != null && !w.bamen && started) { var m = ex.mato(); hud[21] = 1; Doko(m, 22); hud[25] = (m - o.Mune).Len; }
            hud[26] = o.p.y; hud[27] = (int)o.j; hud[28] = w.naka ? 1 : 0; hud[29] = w.ake; hud[30] = w.yariT; hud[31] = 0; hud[32] = 0; foreach (var q in w.kyu) if (q.on && q.Aki) { hud[31] = w.Tsukeru(q) ? 2 : 1; hud[32] = q.nokori / Kyusho.HIRAKU; Doko(q.C + q.N * 0.6f, 33); } hud[36] = hodo.fps; hud[37] = urp != null ? urp.renderScale : 1; hud[38] = w.jikan; hud[39] = w.kiroku; hud[40] = w.ochita; hud[41] = w.kaeshi; hud[42] = w.utareta; hud[43] = ex.mitsuke; hud[44] = w.tai.Ikiteru; hud[45] = w.u.waza == Ugoki.Waza.Buru || w.u.waza == Ugoki.Waza.Sao ? 1 : 0; hud[46] = w.kime != null ? 1 : 0; hud[47] = ex.Tobaseru ? 1 : 0; hud[48] = o.shigami ? 1 : 0; hud[49] = ex.owatta ? 1 : 0; hud[50] = w.nanido; hud[51] = o.v.Len; hud[52] = w.ki != null ? w.ki.ro : 0; hud[53] = w.nageta; hud[54] = (w.u.pos - w.kame.pos).Flat; hud[55] = ex.moto; Host.Hud(hud);
        }

#if UNITY_EDITOR
        // ---------- Unity の画面の中だけ：▶ で遊ぶ時の、せりふと手引き ----------
        string kotoW = "", koto = "", te = ""; float kotoT; bool jidou; static readonly string[] NA = { "宿直", "問一", "問一", "問二", "問三", "問四", "最終問題", "夜明け" };
        void Hashira(ref int pr)
        {
            if (Input.GetKeyDown(KeyCode.Return)) { if (!started) Call("{\"k\":\"start\",\"level\":1,\"dan\":0}"); else if (b.w.bamen) Call("{\"k\":\"skip\"}"); else if (b.ex.makeT > 0) Call("{\"k\":\"start\",\"keep\":1,\"dan\":" + b.ex.dan + "}"); } for (int i = 0; i < 8; i++) if (Input.GetKeyDown(KeyCode.F1 + i)) Call("{\"k\":\"start\",\"level\":1,\"dan\":" + i + "}"); if (Input.GetKeyDown(KeyCode.F9)) { jidou = !jidou; Call("{\"k\":\"bot\",\"on\":" + (jidou ? 1 : 0) + "}"); }
        }
        void Kiku(string d) { var j = Js.Parse(d); if (j.S("k") == "iu") { kotoW = j.S("w"); koto = j.S("t"); kotoT = j.F("s") + 0.3f; } else if (j.S("k") == "toi") te = NA[Mathf.Clamp(j.I("n") + (j.I("n") > 1 ? 1 : 0), 0, 7)] + "　" + j.S("t"); }
        void OnGUI()
        {
            if (b == null) return; kotoT -= Event.current.type == EventType.Repaint ? Time.unscaledDeltaTime : 0; float H = Screen.height, W = Screen.width; var g = new GUIStyle(GUI.skin.label) { alignment = TextAnchor.MiddleCenter, fontSize = (int)(H * 0.032f), wordWrap = true }; void Ji(Rect r, string s, Color c) { g.normal.textColor = new Color(0, 0, 0, 0.85f); for (int i = 0; i < 4; i++) GUI.Label(new Rect(r.x + (i % 2 * 2 - 1) * 1.5f, r.y + (i / 2 * 2 - 1) * 1.5f, r.width, r.height), s, g); g.normal.textColor = c; GUI.Label(r, s, g); }
            if (!started) { Ji(new Rect(0, H * 0.80f, W, H * 0.1f), "Game の画面を一度クリックして、Enter で始める（F1〜F8 で、その問から。F9 で、自動の遊び役）", Color.white); return; } if (kotoT > 0) Ji(new Rect(W * 0.1f, H * 0.80f, W * 0.8f, H * 0.12f), koto, kotoW == "h" ? Color.white : new Color(1, 0.62f, 0.56f)); if (te != "" && !b.w.bamen) Ji(new Rect(0, H * 0.02f, W, H * 0.06f), te, new Color(1, 1, 1, 0.85f)); g.alignment = TextAnchor.UpperLeft; if (!b.w.bamen) Ji(new Rect(W * 0.02f, H * 0.03f, W * 0.3f, H * 0.12f), "余裕 " + b.w.yoyu + "　チョーク " + b.w.c.Nokori, Color.white);
        }
#endif
    }
}
