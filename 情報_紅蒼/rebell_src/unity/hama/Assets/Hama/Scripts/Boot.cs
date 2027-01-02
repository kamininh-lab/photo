using System.Globalization;
using UnityEngine;

namespace Hama
{
    /// <summary>はじまり。場面にはカメラとこの部品だけを置き、絵も遊びも、動きだしてから組み立てる</summary>
    public sealed class Boot : MonoBehaviour
    {
        public Camera cam; public Shader hako, ato, shikaku;
        Gamen gamen; Host host; App app; readonly float[] a = new float[32]; bool manual; int bot;

        public static Texture2D E1(byte[] b, bool mip)
        {
            var t = new Texture2D(2, 2, TextureFormat.RGBA32, false, true) { hideFlags = HideFlags.HideAndDontSave }; t.LoadImage(b, !mip); if (mip) { var m = new Texture2D(t.width, t.height, TextureFormat.RGBA32, 5, true) { hideFlags = HideFlags.HideAndDontSave }; m.SetPixels32(t.GetPixels32()); m.Apply(true, true); DestroyImmediate(t); t = m; t.filterMode = FilterMode.Trilinear; } else t.filterMode = FilterMode.Bilinear; t.wrapMode = TextureWrapMode.Clamp; return t;
        }
        static byte[] B(string na) { return Resources.Load<TextAsset>(na).bytes; }
        void Start()
        {
            Application.targetFrameRate = -1; QualitySettings.vSyncCount = 1; Application.runInBackground = true; gameObject.name = "Web"; if (cam == null) cam = Camera.main; host = new Host(); E.nai = s => Debug.LogWarning(s); Miru();
            E.Load(Resources.Load<TextAsset>("e").text); gamen = new Gamen(cam, hako, ato, shikaku, E1(B("e0"), false), E1(B("e1"), true), E1(B("e2"), false)); app = new App(host); Kaku(); host.Yobu("ready");
        }
        void Kaku() { Koma.W = Mathf.Max(64, Screen.width); Koma.H = Mathf.Max(64, Screen.height); app.Kaku(); gamen.Kaku(); }
        /// <summary>ページから、画面の広さと、いまの操作をもらう。並びは page/input.js と同じ</summary>
        Te Miru()
        {
            host.Poll(a); if (a[20] > 0) { E.VW = a[20]; E.VH = a[21]; } if (a[27] > 0) Koma.ms = (int)a[27]; int W = (int)a[22], H = (int)a[23]; if (W > 0 && H > 0 && (Screen.width != W || Screen.height != H)) Screen.SetResolution(W, H, false);
            return new Te { x = a[0], y = a[1], ima = a[2] > 0, osu = a[3] > 0, hanasu = a[4] > 0, yubi = a[5] > 0, migi = a[6] > 0, ugoku = a[7] > 0, hidari = a[8] > 0, hidariOsu = a[9] > 0, migiKey = a[10] > 0, migiOsu = a[11] > 0, ueOsu = a[12] > 0, sitaOsu = a[13] > 0, kettei = a[14] > 0, modoru = a[15] > 0, kaeru = a[16] > 0, yasumi = a[17] > 0, oto = a[18] > 0, juji = a[19], doro = a[24] > 0, ue = a[25] > 0, sita = a[26] > 0 };
        }
        void Update() { if (manual || app == null) return; Susumu(Mathf.Min(Time.unscaledDeltaTime, .05f), true); }
        void Susumu(float dt, bool kaku) { var te = Miru(); app.Susumu(dt, te); if (bot > 0 && app.ima is Tatakai) ((Tatakai)app.ima).bot = bot; if (kaku) Kaku(); }

        // ---- 確かめ用。ページから SendMessage("Web", "Call", "step 30 0.0166") のように呼ぶ ----
        static float N(string s) { return float.Parse(s, CultureInfo.InvariantCulture); }
        void Koe() { for (int i = 0; i < Kiroku.KOE; i++) if (app.ki.koe[i] == 0) app.ki.koe[i] = 1 + i % 2; }
        public void Call(string s)
        {
            var q = s.Split(' '); switch (q[0])
            {
                case "manual": manual = q[1] == "1"; break;
                case "step": { int n = int.Parse(q[1]); float dt = q.Length > 2 ? N(q[2]) : 1 / 60f; for (int i = 0; i < n; i++) Susumu(dt, i == n - 1); break; }
                case "tata": Koe(); app.He(new Tatakai(q.Length > 1 ? int.Parse(q[1]) : 1)); break;
                case "ba": Koe(); app.ki.ba = int.Parse(q[1]); app.He(Maku.Tukuru(app.ki.ba)); break;
                case "koe": Koe(); break;
                case "oku": if (app.ima is Aruku) ((Aruku)app.ima).Oku(N(q[1]), N(q[2])); break;
                case "bot": bot = int.Parse(q[1]); break;
                case "state": host.Yobu("state " + app.ima.GetType().Name + " " + app.ki.KoeKazu + " " + (Katari.Aru ? 1 : 0) + " " + app.ima.Nani() + " | " + E.VW + "x" + E.VH + " " + Screen.width + "x" + Screen.height + " " + SystemInfo.graphicsDeviceName); break;
            }
        }
    }
}
