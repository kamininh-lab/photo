using System.Globalization;
using UnityEngine;

namespace Waka
{
    /// <summary>はじまり。場面にはカメラとこの部品だけを置き、絵も遊びも、動きだしてから組み立てる</summary>
    public sealed class Boot : MonoBehaviour
    {
        public Camera cam; public Shader shikaku, kasane;
        Gamen gamen; Host host; App app; readonly float[] a = new float[40]; bool manual; int bot;

        static Texture2D E1(string na) { var t = new Texture2D(2, 2, TextureFormat.RGBA32, false, true) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; t.LoadImage(Resources.Load<TextAsset>(na).bytes, true); t.filterMode = FilterMode.Point; return t; }
        void Start()
        {
            Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; Application.runInBackground = true; gameObject.name = "Web"; if (cam == null) cam = Camera.main; host = new Host(); Miru();
            E.Load(Resources.Load<TextAsset>("e").text); gamen = new Gamen(cam, shikaku != null ? shikaku : Shader.Find("Waka/Shikaku"), kasane != null ? kasane : Shader.Find("Waka/Kasane"), E1("e0"), E1("e1"), E1("e2")); app = new App(host); app.Kaku(); gamen.Kaku(app.sousa); host.Yobu("ready");
        }
        /// <summary>ページから、画面の広さと、いまの操作をもらう。並びは page/input.js と同じ</summary>
        Te Miru()
        {
            host.Poll(a); if (a[20] > 0) { E.VW = a[20]; E.VH = a[21]; } int W = (int)a[22], H = (int)a[23]; if (W > 0 && H > 0 && (Screen.width != W || Screen.height != H)) Screen.SetResolution(W, H, false);
            return new Te { x = a[0], y = a[1], ima = a[2] > 0, osu = a[3] > 0, hanasu = a[4] > 0, yubi = a[5] > 0, migi = a[6] > 0, ugoku = a[7] > 0, hidari = a[8] > 0, hidariOsu = a[9] > 0, migiKey = a[10] > 0, migiOsu = a[11] > 0, ueOsu = a[12] > 0, sitaOsu = a[13] > 0, kettei = a[14] > 0, modoru = a[15] > 0, kaeru = a[16] > 0, yasumi = a[17] > 0, oto = a[18] > 0, jx = a[30], jy = a[31], wa = a[32] > 0, wx = a[33], wy = a[34], wx2 = a[35], wy2 = a[36], doro = a[24] > 0, ue = a[25] > 0, sita = a[26] > 0 };
        }
        void Update() { if (manual || app == null) return; Koma(Mathf.Min(Time.unscaledDeltaTime, .05f), true); }
        void Koma(float dt, bool kaku) { var te = Miru(); if (bot > 0) Bot1(dt); app.Susumu(dt, te); if (kaku) { app.Kaku(); gamen.Kaku(app.sousa); } }

        // ---- 確かめ用。ページから SendMessage("Web", "Call", "step 30 0.0166") のように呼ぶ ----
        void Bot1(float dt) { var d = app.ima as Tatakai; if (d != null) d.Makaseru(bot); }
        static float N(string s) { return float.Parse(s, CultureInfo.InvariantCulture); }
        public void Call(string s)
        {
            var q = s.Split(' '); switch (q[0])
            {
                case "manual": manual = q[1] == "1"; break;
                case "step": { int n = int.Parse(q[1]); float dt = q.Length > 2 ? N(q[2]) : 1 / 60f; for (int i = 0; i < n; i++) Koma(dt, i == n - 1); break; }
                case "maku": app.MakuHe(int.Parse(q[1])); break;
                case "kaiwa": app.KaiwaHe(q[1]); break;
                case "jikan": { var d = app.ima as Tatakai; if (d != null) d.k.t = N(q[1]); break; }
                case "bot": bot = int.Parse(q[1]); if (bot == 0 && app.ima is Tatakai) ((Tatakai)app.ima).Makaseru(-1); break;
                case "state": { var d = app.ima as Tatakai; host.Yobu("state " + app.ima.GetType().Name + (d == null ? "" : " " + d.no + " " + d.dan + " " + (int)d.k.t + " " + d.k.lv + " " + d.k.kazu + " " + (int)d.k.hp + " " + d.k.teki.Count + " " + (int)d.k.x + " " + (int)d.k.y) + " |" + E.VW + "x" + E.VH + " " + Screen.width + "x" + Screen.height + " " + SystemInfo.graphicsDeviceName); break; }
            }
        }
    }
}
