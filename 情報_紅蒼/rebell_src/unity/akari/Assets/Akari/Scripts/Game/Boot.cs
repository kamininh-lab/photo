using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering.Universal;

namespace Akari
{
    /// <summary>
    /// はじまり。場面にはこの部品だけを置き、ほかの物は、動きだしてから全部ここで作る。
    /// 遊びと絵は Butai（舞台）が持つ。ここは、ページとのやりとり、操作の受けとり、絵の細かさの加減だけ
    /// </summary>
    public sealed class Boot : MonoBehaviour
    {
        /// <summary>操作の印。ページの input.js の BIT と同じ</summary>
        public const int TATAMU = 1, FUE = 2, MAE = 4;
        public Camera cam; public Shader[] shaders; public static Boot I; public Butai b; readonly float[] key = new float[12], hud = new float[64]; readonly StringBuilder sb = new StringBuilder(2048); bool ready, deta, paused, started; float matu; readonly Hodo hodo = new Hodo(); public float quality; UniversalRenderPipelineAsset urp; public bool manual; Bot bot; readonly Texture2D[] kao = new Texture2D[2]; readonly string[] kaoNa = new string[2]; readonly int[] chikaku = new int[5];
        public Shader Sh(string n) { foreach (var s in shaders) if (s != null && s.name == n) return s; return Shader.Find(n); }

        void Start()
        {
            I = this; Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; urp = UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset; gameObject.name = "Web"; if (cam == null) cam = Camera.main; cam.clearFlags = CameraClearFlags.SolidColor; cam.nearClipPlane = 1; cam.farClipPlane = 120000; cam.backgroundColor = new Color(0.10f, 0.12f, 0.30f); Application.runInBackground = true;
            b = new Butai(Sh, Application.isMobilePlatform || Host.Pack("karui") != null);      // 軽くするかは、ページも見分ける（iPad は、自分を Mac と名のる。メモリーの少ない機械も）
            b.k.tsukuri = 40; b.k.jimenN = 6; Fit(true); Frame(0.016f); ready = true;
        }

        // ---------- ページから ----------
        public void Call(string s)
        {
            if (b == null) return; var j = Js.Parse(s); switch (j.S("k"))
            {
                case "start": b.Hajime(j.B("mono")); started = true; paused = false; b.k.tsukuri = 30; break;
                case "ba": b.Ba(j.S("v")); break;
                case "tobidasu": b.Tobidasu(); break;
                case "miokuri": b.Miokuri(); b.k.tsukuri = 30; break;
                case "title": started = false; paused = false; bot = null; b.Dai(); b.k.tsukuri = 30; break;
                case "pause": paused = j.B("on"); break;
                case "size": { int W = j.I("w"), H = j.I("h"); if (W > 0 && H > 0 && (Screen.width != W || Screen.height != H)) Screen.SetResolution(W, H, false); break; }
                case "quality": quality = j.F("v"); hodo.Reset(); Fit(true); break;
                case "hz": hodo.Jougen(j.F("v")); break;
                case "manual": manual = j.B("on"); break;
                case "step": { int n = j.I("n", 1); float dt = j.F("dt", 1 / 60f); for (int i = 0; i < n; i++) Frame(dt); break; }
                case "bot": bot = j.F("v") > 0 ? new Bot(b) { umai = j.F("v") } : null; break;
                case "cheat": if (j.Has("p")) { var f = j["p"].Floats; b.Tobu(new Vector3(f[0], f[1], f[2]), f[3] * Mathf.Deg2Rad); started = true; } if (j.Has("t")) b.tobuT = j.F("t"); if (j.Has("hi")) Tenki.hi = j.F("hi"); if (j.Has("aka")) b.k.aka.Zenbu(j.F("aka")); break;
                case "iro": { var f = j["v"].Floats; if (f.Length == 4) Tenki.teire = new Vector4(f[0], f[1], f[2], f[3]); break; }      // 仕上げの色：明るさ・あざやかさ・にじみ・四すみの暗さ（どれも 1 が元のまま）
                case "state": Out("[\"state\"," + N(b.t.p.x) + "," + N(b.t.p.y) + "," + N(b.t.p.z) + "," + Q(b.b.ToString()) + "," + b.tomotta + "," + N(b.tobuT) + "," + N(hodo.fps) + "," + N(urp != null ? urp.renderScale : 1) + "]"); Flush(); break;
            }
        }

        // ---------- 細かさ ----------
        /// <summary>おそい機械では、絵の細かさを自分で下げ、はるかな森も休ませる。下げてもむだなら、もどす（決め方は Hodo）</summary>
        void Fit(bool now) { if (urp == null) return; float s = quality == 1 ? 1 : quality == 2 ? 0.8f : quality == 3 ? 0.62f : hodo.s; Look.fine = !Shiryo.karui && quality != 3 && s > 0.97f; b.k.shizen.kiOn = s < 0.7f ? 0.8f : 1; if (Mathf.Abs(urp.renderScale - s) > 0.01f) urp.renderScale = s; if (now) { int m = quality == 3 ? 1 : 4; if (urp.msaaSampleCount != m) urp.msaaSampleCount = m; Shader.SetGlobalFloat("_Fuchi", m > 1 ? 1 : 0); } }
        void Update() { if (!ready || manual) return; if (hodo.Tick(Time.unscaledDeltaTime, quality == 0 && started && !paused)) Fit(false); Frame(Mathf.Min(Time.unscaledDeltaTime, 0.066f)); if (!deta) Deru(); else if (b.k.tsukuri > 1) b.k.tsukuri--; }
        /// <summary>題の景色の地面と町が貼りおわったら、下稽古をして、幕をあげる（地面を待つのは、長くても 9 秒）</summary>
        void Deru() { if (keiko == 0) { matu += Time.unscaledDeltaTime; if (b.k.nokori > 0 && matu < 9) return; } if (Keiko(keiko++)) return; deta = true; b.k.jimenN = 1; Out("[\"ready\"," + b.zenbu + "," + b.muraN.Length + "]"); Flush(); }
        /// <summary>
        /// 下稽古。塗りは、初めて描く時に組まれて、その間は絵が止まる。だから、気球・二人・しずく・布・家と森の影・草・提灯・夜の灯りを、幕の裏で、遊びと同じ順に一度ずつ描いておく。
        /// 地面の写真は貼りかえない（tomeru。題の景色の分を、のこしておく）。まだ続くなら true
        /// </summary>
        int keiko; bool Keiko(int n)
        {
            var m = Butai.MATO; switch (n)
            {
                case 0: b.k.tomeru = true; b.k.tsukuri = 30; b.Hajime(true); break;
                case 2: b.Ba("k4"); break;
                case 4: b.Tobidasu(); break;
                case 6: b.Tobu(new Vector3(20900, b.k.ch.Takasa(20900, 18700) + 70, 18700), 0.35f); b.fx.Hana(b.t.p + b.t.Mae * 40, 12); break;      // 古仁屋の港を、昼の光で低く
                case 11: b.Tobu(new Vector3(m.x - 16, 19, m.z - 12), 0.45f); b.tobuT = 21; Tenki.hi = -4.5f; break; case 14: b.t.p.y = 4.4f; break;      // 提灯の輪の前へ、ほんとうに降りる
                case 16: b.Ba("e1"); break;
                case 18: b.Ba("e2"); break;
                case 20: b.Miokuri(); b.baT = 16; b.k.aka.Zenbu(1); break;      // 島じゅうの灯りを、空から
                case 22: b.fx.Keshi(); b.Dai(); b.k.tomeru = false; b.k.tsukuri = 40; break;
            }
            return n < 25 || n < 120 && (b.k.nokori > 0 || b.k.machi.Isogashii);
        }

        // ---------- 1 コマ ----------
        void Frame(float dt)
        {
            Host.Poll(key, dt); int pr = (int)key[5], hd = (int)key[6]; if (paused) dt = 0; var t = new Te(); if (started) { t.x = Mathf.Clamp(key[0], -1, 1); t.y = Mathf.Clamp(key[1], -1, 1); t.kx = key[2]; t.ky = key[3]; t.tatamu = ((hd | pr) & TATAMU) != 0; t.fueJ = (pr & FUE) != 0; if ((pr & MAE) != 0) { b.kx = 0; b.ky = 0; } if (bot != null) { float x = t.kx, y = t.ky; t = bot.Te(); t.kx = x; t.ky = y; } }
            b.Tick(paused ? default : t, dt, cam, Screen.height); Kao(0, b.kure, dt); Kao(1, b.aoi, dt); foreach (var s in b.koto) if (deta) Out(Q(s)); b.koto.Clear(); Flush(); Hud();
        }
        void Kao(int i, Hero h, float dt)
        {
            if (!h.gameObject.activeSelf || h.Model == null) return; var t = kao[i]; if (t == null) { t = kao[i] = new Texture2D(512, 512, TextureFormat.RGBA32, true, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 8, hideFlags = HideFlags.HideAndDontSave }; t.Apply(true, false); } if (Host.Face(i, h.FaceName, t, dt) && kaoNa[i] == null) { kaoNa[i] = "on"; h.Model.FaceTexture(t); }
        }

        // ---------- ページへ ----------
        void Out(string s) { if (sb.Length > 0) sb.Append(','); sb.Append(s); }
        void Flush() { if (sb.Length > 0) { Host.Say("[" + sb + "]"); sb.Length = 0; } }
        static string Q(string s) { return s == null ? "\"\"" : "\"" + s.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\""; }
        static string N(float v) { return float.IsNaN(v) || float.IsInfinity(v) ? "0" : v.ToString("0.###", CultureInfo.InvariantCulture); }
        /// <summary>世界の点が、画面のどこか。うしろなら false</summary>
        bool Doko(Vector3 p, int at) { var v = cam.WorldToViewportPoint(p - Tenki.org); hud[at] = v.x; hud[at + 1] = 1 - v.y; return v.z > 0 && v.x > -0.05f && v.x < 1.05f && v.y > -0.05f && v.y < 1.05f; }
        void Hud()
        {
            var t = b.t; var m = Butai.MATO - t.p; hud[0] = started ? (int)b.b : 0; hud[1] = t.p.y; hud[2] = t.agl; hud[3] = b.b == Butai.B.Ochiru ? 80 : t.v; hud[4] = b.b >= Butai.B.Chaku ? b.tomottaC : b.tomotta; hud[5] = b.zenbu; hud[6] = b.shizuku; hud[7] = b.nagameM; hud[8] = t.tatami; hud[9] = t.ageru; hud[10] = new Vector2(m.x, m.z).magnitude; hud[11] = Mathf.Atan2(m.x, m.z); hud[12] = t.yaw; hud[13] = Tenki.hi; hud[14] = b.tobuT; hud[15] = b.chakuD; hud[16] = b.fueT; hud[17] = t.p.x; hud[18] = t.p.z; hud[19] = b.fude; hud[20] = t.vy; hud[21] = hodo.fps; hud[22] = urp != null ? urp.renderScale : 1; hud[23] = t.kaze; hud[24] = b.bt; hud[25] = b.baT; hud[26] = b.fx.Tori(t.p) ? 1 : 0; hud[27] = Doko(Butai.MATO + Vector3.up * 12, 28) ? 1 : 0;
            // 近くの集落の名札（番号, 左右, 上下, 灯りのわりあい）を 5 つまで
            for (int i = 0; i < 5; i++) { hud[30 + i * 4] = -1; chikaku[i] = -1; } if (b.b == Butai.B.Tobu || b.b == Butai.B.Oriru) { for (int k = 0; k < 5; k++) { float best = 9000; int w = -1; for (int i = 0; i < b.muraN.Length; i++) { var q = b.k.s.mura[i]; if (q.na == "" || System.Array.IndexOf(chikaku, i) >= 0) continue; float d = (q.p - t.p).magnitude - Mathf.Min(1500, b.muraN[i]); if (d < best && Doko(q.p + Vector3.up * 90, 31 + k * 4)) { best = d; w = i; } } if (w < 0) break; chikaku[k] = w; hud[30 + k * 4] = w; Doko(b.k.s.mura[w].p + Vector3.up * 90, 31 + k * 4); hud[33 + k * 4] = b.muraT[w] / (float)Mathf.Max(1, b.muraN[w]); } }
            // 近くの、まだ見ていない景色
            hud[50] = -1; if (b.b == Butai.B.Tobu) { float best = 7000; for (int i = 0; i < Butai.NAGAME.Length; i++) if ((b.nagameM >> i & 1) == 0) { float d = new Vector2(Butai.NAGAME[i].p.x - t.p.x, Butai.NAGAME[i].p.z - t.p.z).magnitude; if (d < best && Doko(Butai.NAGAME[i].p + Vector3.up * 200, 51)) { best = d; hud[50] = i; } } if (hud[50] >= 0) Doko(Butai.NAGAME[(int)hud[50]].p + Vector3.up * 200, 51); }
            hud[53] = b.muraC; hud[54] = b.b == Butai.B.Ochiru ? b.t.bank : 0; Host.Hud(hud);
        }

#if UNITY_EDITOR
        // ---------- Unity の画面の中だけ：▶ で遊ぶ時 ----------
        void LateUpdate() { if (Input.GetKeyDown(KeyCode.Return)) Call(!started ? "{\"k\":\"start\"}" : b.b == Butai.B.Chaku ? "{\"k\":\"miokuri\"}" : "{\"k\":\"title\"}"); if (Input.GetKeyDown(KeyCode.F9)) Call("{\"k\":\"bot\",\"v\":" + (bot == null ? 1 : 0) + "}"); }
        void OnGUI() { if (b != null && !started) GUI.Label(new Rect(20, 20, 900, 30), "Game の画面を一度クリックして、Enter で始める（F9 で、自動の遊び役）"); }
#endif
    }
}
