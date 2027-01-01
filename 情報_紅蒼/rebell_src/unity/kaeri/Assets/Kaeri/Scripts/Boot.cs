using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering.Universal;

namespace Kaeri
{
    /// <summary>はじまり。場面にはこの部品とカメラと光だけを置き、ほかは動きだしてから全部作る。ページとのやりとりも、ここ</summary>
    public sealed class Boot : MonoBehaviour
    {
        public Camera cam; public Light hi; public Shader[] shaders; public static Boot I; public Butai b; readonly float[] key = new float[6], hud = new float[72]; readonly StringBuilder sb = new StringBuilder(4096); bool ready, paused; readonly Hodo hodo = new Hodo(); float quality; UniversalRenderPipelineAsset urp; public bool manual; bool bot; int mochi; float otoT;
        public Shader Sh(string n) { foreach (var s in shaders) if (s != null && s.name == n) return s; return Shader.Find(n); }
        void Start() { gameObject.name = "Web"; Init(); }
        public void Init()
        {
            I = this; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; Application.runInBackground = true; urp = UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset; cam.clearFlags = CameraClearFlags.Skybox; cam.allowHDR = true; b = new Butai(cam, hi, transform, Sh); ready = true; Out("[\"ready\"]"); Flush();
        }

        // ---------- ページから ----------
        public void Call(string s)
        {
            if (b == null) return; var j = Js.Parse(s); var w = b.w; switch (j.S("k"))
            {
                case "start": { w.nanido = Mathf.Clamp(j.I("level", w.nanido), 0, 2); if (j.B("shin")) { w.jikan = 0; w.surete = w.kaeshi = w.yokete = w.renMax = w.tomoN = w.tomoBit = w.ochita = 0; w.yabureta = 0; } var r = j["rec"]; if (!r.IsNull) { w.jikan = r.F("t"); w.surete = r.I("s"); w.kaeshi = r.I("k"); w.renMax = r.I("r"); w.tomoBit = r.I("b"); w.tomoN = 0; for (int i = 0; i < 12 + 2; i++) if ((w.tomoBit >> i & 1) != 0) w.tomoN++; w.ochita = r.I("o"); w.yabureta = r.F("y"); } b.Hajime(Mathf.Clamp(j.I("n"), 0, 5), j.F("s"), j.B("cut", true)); paused = false; break; }
                case "again": if (j.Has("level")) w.nanido = Mathf.Clamp(j.I("level"), 0, 2); b.Modoru(j.F("s")); paused = false; break;
                case "title": b.Hajime(3, 60, false); w.j = Sekai.J.Dai; w.tayori.Clear(); w.oto.Clear(); paused = false; break;
                case "pause": paused = j.B("on"); break;
                case "skip": if (w.Cut) w.cutT = Mathf.Max(w.cutT, w.cutL * 0.82f); break;
                case "tenka": w.shizukaOn = true; break;
                case "size": { int W = j.I("w"), H = j.I("h"); if (W > 0 && H > 0 && (Screen.width != W || Screen.height != H)) Screen.SetResolution(W, H, false); break; }
                case "quality": quality = j.F("v"); hodo.Reset(); Fit(true); break;
                case "hz": hodo.Jougen(j.F("v")); break;
                case "eye": b.kame.yure = j.F("yure"); b.kame.katamuki = j.F("kata", 1); break;
                case "manual": manual = j.B("on"); break;
                case "step": { int n = j.I("n", 1); float dt = j.F("dt", 1 / 60f); for (int i = 0; i < n; i++) Frame(dt, i == n - 1); break; }
                case "bot": bot = j.B("on", true); w.jidou = bot; w.muteki = j.B("muteki"); break;
                case "state": Out("[\"state\"," + w.b?.no + "," + N(w.s) + "," + N(w.x) + "," + N(w.y) + "," + N(w.v) + "," + w.nuno + "," + Q(w.j.ToString()) + "," + N(hodo.fps) + "," + N(urp != null ? urp.renderScale : 1) + "," + w.surete + "," + b.fx.Kazu + "]"); Flush(); break;
            }
        }
        void Fit(bool now) { if (urp == null) return; float s = quality == 1 ? 1 : quality == 2 ? 0.8f : quality == 3 ? 0.62f : hodo.s; if (Mathf.Abs(urp.renderScale - s) > 0.01f) urp.renderScale = s; if (now) { int m = quality == 3 ? 1 : 4; if (urp.msaaSampleCount != m) urp.msaaSampleCount = m; } }
        void Update() { if (!ready || manual) return; if (hodo.Tick(Time.unscaledDeltaTime, quality == 0 && b.w.j == Sekai.J.Asobu && !paused)) Fit(false); Frame(Mathf.Min(Time.unscaledDeltaTime, 0.066f), true); }

        // ---------- 1 コマ ----------
        public void Frame(float dt, bool egaku)
        {
            Host.Poll(key, dt); var w = b.w; int pr = (int)key[2], hd = (int)key[3]; if (!paused && w.b != null)
            {
                int n = Mathf.Clamp(Mathf.CeilToInt(dt * 60 - 0.2f), 1, 4); float h = dt / n; for (int i = 0; i < n; i++) { var t = new Te { x = key[0], y = key[1], kasoku = (hd & 1) != 0 }; if (i == 0) { t.yoko = (pr & 2) != 0; t.maku = (pr & 4) != 0; } if (bot) t = w.Bot(); b.Tick(ref t, h); }
            }
            if (!egaku) { if (w.tayori.Count > 200) w.tayori.Clear(); return; } if (w.b != null) b.Miru(); Dasu(); Hud();
        }

        // ---------- ページへ ----------
        void Out(string s) { if (sb.Length > 0) sb.Append(','); sb.Append(s); }
        void Flush() { if (sb.Length > 0) { Host.Say("[" + sb + "]"); sb.Length = 0; } }
        static string Q(string s) { return s == null ? "\"\"" : "\"" + s.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\""; }
        public static string N(float v) { return float.IsNaN(v) || float.IsInfinity(v) ? "0" : v.ToString("0.###", CultureInfo.InvariantCulture); }
        void Dasu()
        {
            var w = b.w; foreach (var d in w.tayori) Out(d); w.tayori.Clear(); foreach (var e in w.oto) { var v = e.p - cam.transform.position; float l = v.magnitude; Out("[" + Q(e.k) + "," + N(l < 0.1f ? 0 : Mathf.Clamp(Vector3.Dot(v, cam.transform.right) / l, -1, 1)) + "," + N(l) + "," + N(e.v) + "]"); } w.oto.Clear(); Flush();
        }
        void Hud()
        {
            var w = b.w; if (w.b == null) { hud[0] = 0; Host.Hud(hud); return; } var h = hud; h[0] = w.j == Sekai.J.Dai ? 0 : w.Cut ? 4 : 1 + (int)w.j - 1; h[1] = w.b.no; h[2] = w.nuno; h[3] = w.nunoMax; h[4] = w.flow; h[5] = w.nenryo; h[6] = w.v; h[7] = Mathf.Clamp01(w.s / w.b.owari); h[8] = w.b.honoo && !w.deta ? w.heda / w.hedaMax : -1; h[9] = w.renzoku; h[10] = w.renT / 3.2f; var p = cam.WorldToViewportPoint(w.pos); h[11] = p.x; h[12] = 1 - p.y; h[15] = Mathf.Clamp01(1 - w.yokoCd / 0.95f); h[16] = Mathf.Clamp01(1 - w.makuCd / 1.15f); h[17] = w.tomoBit; h[18] = w.jikan; h[19] = hodo.fps; h[20] = urp != null ? urp.renderScale : 1; h[21] = w.ochita; h[22] = w.mutekiT > 0 ? 1 : 0; h[23] = w.b.netsu ? w.netsuA : -1; h[24] = w.b.netsu ? w.Zure : 0; h[25] = w.surete; h[26] = w.kaeshi; h[27] = w.renMax; h[28] = w.kasoku ? 1 : 0; h[29] = w.hibiT; h[30] = w.yabureta; h[31] = w.nanido; h[32] = w.flashT; w.flashT = Mathf.Max(0, w.flashT - Time.unscaledDeltaTime);
            int m = 0; float chika = 9; foreach (var d in w.dan) { if (d.an < 0 || d.t < 0 || d.shinda || d.kaesu || d.d < 0) continue; float tg = d.d / Mathf.Max(40, -d.vd); if (d.vd > -40) tg = 3; chika = Mathf.Min(chika, tg); if (m < 8) { var q = cam.WorldToViewportPoint(d.pos); if (q.z > 0) { h[40 + m * 3] = q.x; h[41 + m * 3] = 1 - q.y; h[42 + m * 3] = tg; m++; } } } h[13] = m; h[14] = chika; int z = 0; foreach (var t in w.b.tomo) { if (t.totta || t.s < w.s + 20 || t.s > w.s + 900 || z > 0) continue; var q = cam.WorldToViewportPoint(t.w); if (q.z > 0) { h[34] = q.x; h[35] = 1 - q.y; z++; } } h[33] = z; Host.Hud(h);
        }
    }
}
