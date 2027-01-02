using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering.Universal;

namespace Hyakki
{
    /// <summary>はじまり。場面にはこの部品だけを置く。ここは、ページとのやりとり、操作の受けとり、絵の細かさの加減だけ</summary>
    public sealed class Boot : MonoBehaviour
    {
        public Camera cam; public static Boot I; public Game g; readonly float[] key = new float[12], hud = new float[64]; readonly StringBuilder sb = new StringBuilder(4096); bool ready, paused, started; readonly Hodo hodo = new Hodo(); public float quality; UniversalRenderPipelineAsset urp; public bool manual; public Bot bot; [System.NonSerialized] public float[] camOver;
        void Start() { Hajimeru(); }
        public void Hajimeru()
        {
            I = this; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; urp = UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset; gameObject.name = "Web"; if (cam == null) cam = Camera.main; cam.clearFlags = CameraClearFlags.SolidColor; cam.nearClipPlane = 0.12f; cam.farClipPlane = 6500; cam.backgroundColor = new Color(0.05f, 0.03f, 0.12f); Application.runInBackground = true; g = new Game(); ready = true; Out("[\"ready\"]"); Flush();
        }
        public void Call(string s)
        {
            if (g == null) return; var j = Js.Parse(s); switch (j.S("k"))
            {
                case "start": { int d = Mathf.Clamp(j.I("dan"), 0, 8); if (j.Has("level")) g.nanido = Mathf.Clamp(j.I("level", 1), 0, 2); g.Hajime(d, j.B("keep")); started = true; paused = false; break; }
                case "title": started = false; paused = false; bot = null; g.Dai(); break;
                case "pause": paused = j.B("on"); break;
                case "skip": g.Tobasu(); break;
                case "size": { int W = j.I("w"), H = j.I("h"); if (W > 0 && H > 0 && (Screen.width != W || Screen.height != H)) Screen.SetResolution(W, H, false); break; }
                case "quality": quality = j.F("v"); hodo.Reset(); Fit(true); break;
                case "hz": hodo.Jougen(j.F("v")); break;
                case "manual": manual = j.B("on"); break;
                case "step": { int n = j.I("n", 1); float dt = j.F("dt", 1 / 60f); for (int i = 0; i < n; i++) Frame(dt); break; }
                case "bot": bot = j.B("on", true) ? new Bot(g) { heta = j.F("heta") } : null; break;
                case "cam": { var a = j["v"]; if (a.Count < 7) { camOver = null; break; } camOver = new float[7]; for (int i = 0; i < 7; i++) camOver[i] = a[i].Num; break; }
                case "cheat": if (j.Has("akari")) { g.akari = j.I("akari"); g.ke.Akari(g.akari); } if (j.Has("gauge")) g.gauge = j.F("gauge"); if (j.Has("yoake")) g.ke.yoake = g.ke.yoakeTo = j.F("yoake"); break;
                case "state": Out("[\"state\"," + g.dan + ",\"" + g.mo + "\"," + g.akari + "," + g.Nokori + "," + N(g.jikan) + "," + N(hodo.fps) + "," + N(urp != null ? urp.renderScale : 1) + "," + g.taoN + "," + g.kyuN + "," + g.renMax + "," + g.utta + "," + (g.nushi != null ? g.nushi.dan * 10 + g.nushi.hp : 0) + "," + N(g.HaraWari) + "]"); Flush(); break;
            }
        }
        void Fit(bool now) { if (urp == null) return; float s = quality == 1 ? 1 : quality == 2 ? 0.8f : quality == 3 ? 0.62f : hodo.s; if (Mathf.Abs(urp.renderScale - s) > 0.01f) urp.renderScale = s; if (now) { int m = quality == 3 ? 1 : 4; if (urp.msaaSampleCount != m) urp.msaaSampleCount = m; } }
        void Update() { if (!ready || manual) return; if (hodo.Tick(Time.unscaledDeltaTime, quality == 0 && started && !paused)) Fit(false); Frame(Mathf.Min(Time.unscaledDeltaTime, 0.066f)); }
        public void Frame(float dt)
        {
            Host.Poll(key, dt); var t = new Sousa { x = key[0], y = key[1], dx = key[2], dy = key[3], zoom = key[4], osu = (int)key[5], motsu = (int)key[6] | (int)key[5] };
#if UNITY_EDITOR
            if (Application.isPlaying) Kagi(ref t);
#endif
            if (!paused) { if (bot != null) t = bot.Te(dt); int n = Mathf.Clamp(Mathf.CeilToInt(dt * 60 - 0.2f), 1, 4); t.dx /= n; t.dy /= n; for (int i = 0; i < n; i++) { g.Step(ref t, dt / n); t.osu = 0; t.zoom = 0; } }
            g.Draw(cam, paused ? 0 : dt); if (camOver != null) { var c = camOver; cam.transform.position = new Vector3(c[0], c[1], c[2]); cam.transform.LookAt(new Vector3(c[3], c[4], c[5])); cam.fieldOfView = c[6]; } foreach (var d in g.dayori) Out(d); g.dayori.Clear(); Flush(); Hud();
        }
        void Out(string s) { if (sb.Length > 0) sb.Append(','); sb.Append(s); } void Flush() { if (sb.Length > 0) { string s = "[" + sb + "]"; sb.Length = 0; Host.Say(s); } }
        static string N(float v) { return float.IsNaN(v) || float.IsInfinity(v) ? "0" : v.ToString("0.###", CultureInfo.InvariantCulture); }
        /// <summary>世界の点が、画面のどこか（外なら、ふちへ寄せる）。[x, y, 外か]</summary>
        void Doko(Vector3 p, int at) { var v = cam.WorldToViewportPoint(p); float x = v.x, y = 1 - v.y; bool ura = v.z < 0; if (ura) { x = 1 - x; y = 1 - y; float m = Mathf.Max(Mathf.Abs(x - 0.5f), Mathf.Abs(y - 0.5f), 1e-3f); x = 0.5f + (x - 0.5f) / m; y = 0.5f + (y - 0.5f) / m; } hud[at] = x; hud[at + 1] = y; hud[at + 2] = ura || x < 0 || x > 1 || y < 0 || y > 1 ? 1 : 0; }
        void Hud()
        {
            hud[0] = started ? 1 : 0; hud[1] = g.dan; hud[2] = (int)g.mo; hud[3] = g.hiki; hud[4] = g.hiiteru && g.hiki >= 1 ? g.hikiT + 0.001f : 0; hud[5] = g.akari; hud[6] = g.gauge; hud[7] = g.ya != null ? Mathf.Clamp01(g.ya.life / 7) : 0; hud[8] = g.ya != null ? g.ya.ren : 0; hud[9] = cam.fieldOfView; hud[10] = g.dan >= 1 && g.dan <= 5 ? g.Nokori : 0; Mato ab = null; float z = 1e9f; foreach (var m in g.mato) if (m is Mamono q && q.ikiteru) { float s = q.shu == Shu.Hidama ? (q.pos - g.hito.pos).magnitude - 200 : q.shu == Shu.Tori ? (q.pos - q.hito).magnitude + 30 : q.shu == Shu.Cho ? 400 : q.pos.z - 158; s /= q.shu == Shu.Okami ? 2 : 1; if (s < z) { z = s; ab = m; } } hud[14] = ab != null ? z : 999; if (ab != null) Doko(ab.Kyusho, 11);
            hud[15] = g.iki / 3; hud[16] = g.nushi != null ? g.nushi.hp : 0; hud[17] = g.nushi != null ? g.nushi.hpMax : 0; if (g.mo == Game.Mo.Ute) { var p = g.Sashi(out var at, out int k); hud[18] = at == null ? 0 : k == 0 ? 3 : k == 1 ? 2 : 1; hud[19] = (p - g.camP).magnitude; } else hud[18] = 0; hud[20] = hodo.fps; hud[21] = urp != null ? urp.renderScale : 1; hud[22] = g.hito.fuseru ? 1 : 0; hud[23] = g.hirumi; hud[24] = g.ya != null ? g.ya.tobi : 0; hud[25] = g.HaraWari; hud[26] = g.jikan; hud[27] = g.ikiOn ? 1 : 0; hud[28] = g.furuiYa ? 1 : 0; hud[29] = g.ke.yoake;
            // 近い急所 8 つの場所（ページが、小さな印を重ねる）
            int c = 0; foreach (var m in g.mato) { if (c >= 8) break; if (!m.ikiteru) continue; var v = cam.WorldToViewportPoint(m.Kyusho); if (v.z < 1 || v.x < 0 || v.x > 1 || v.y < 0 || v.y > 1) continue; hud[32 + c * 4] = v.x; hud[33 + c * 4] = 1 - v.y; hud[34 + c * 4] = v.z; hud[35 + c * 4] = m.Aki ? 1 : 0; c++; } hud[31] = c; Host.Hud(hud);
        }
#if UNITY_EDITOR
        void Kagi(ref Sousa t) { t.dx = Input.GetAxis("Mouse X") * 0.03f; t.dy = -Input.GetAxis("Mouse Y") * 0.03f; int m = 0; if (Input.GetMouseButton(0)) m |= 1; if (Input.GetKey(KeyCode.Space)) m |= 2; if (Input.GetKey(KeyCode.LeftShift)) m |= 4; t.motsu = m; if (Input.GetMouseButtonDown(0)) t.osu |= 1; if (Input.GetKeyDown(KeyCode.Q)) t.osu |= 8; if (Input.GetMouseButtonDown(1)) t.osu |= 16; if (Input.GetKeyDown(KeyCode.Return)) { if (!started) Call("{\"k\":\"start\",\"level\":1,\"dan\":0}"); else Call("{\"k\":\"skip\"}"); } for (int i = 0; i < 8; i++) if (Input.GetKeyDown(KeyCode.F1 + i)) Call("{\"k\":\"start\",\"level\":1,\"dan\":" + i + "}"); }
#endif
    }
}
