using UnityEngine;

namespace Akari
{
    /// <summary>景色のぜんぶを、まとめて持つ。場所の数は世界の m。描くときだけ、見る人の近くを原点にする</summary>
    public sealed class Keshiki
    {
        public readonly Chiri ch; public readonly Shiryo s; public readonly ShimaView shima; public readonly Jimen jimen, chika; public readonly MachiView machi; public readonly ShizenView shizen; public readonly Hikage hikage; public readonly Tomoshibi aka; public readonly Vector4[] nami = new Vector4[4]; public int tsukuri = 1, jimenN = 1, nokori; public float tomoK = 1; public bool tomeru;
        /// <summary>karui：電話など、軽くする機械</summary>
        public Keshiki(System.Func<string, Shader> sh, bool karui)
        {
            Shiryo.karui = karui; Shiryo.Sora(); ch = Shiryo.Chiri(karui ? 2 : 1); s = new Shiryo(); aka = new Tomoshibi(); jimen = new Jimen("jimen", "_Jimen", 2048, 32, karui ? 256 : 512, false); chika = new Jimen("chika", "_Chika", 512, 128, karui ? 256 : 512, true); shima = new ShimaView(sh, Shiryo.E, ch, karui ? 48 : 64); machi = new MachiView(s, ch, sh); shizen = new ShizenView(sh, Shiryo.E, karui, s.namiki); hikage = new Hikage(karui ? 1024 : 2048); if (karui) { machi.tooi = 3600; machi.kuwa = 900; }
        }
        /// <summary>見る場所（世界）と向き。カメラを、原点をずらした場所へ置く</summary>
        public void Kamera(Camera c, Vector3 p, Quaternion q, float fov)
        {
            var o = Tenki.org; if (Mathf.Abs(p.x - o.x) > 900 || Mathf.Abs(p.z - o.z) > 900) Tenki.org = new Vector3(Mathf.Round(p.x / 1024) * 1024, 0, Mathf.Round(p.z / 1024) * 1024); c.transform.SetPositionAndRotation(p - Tenki.org, q); c.fieldOfView = fov;
        }
        public void Tick(Camera c, float dt, int takasaGaso)
        {
            Tenki.Set(dt, c); var p = c.transform.position + Tenki.org; aka.Okuru(); if (!tomeru) nokori = jimen.Tick(p, dt, jimenN) + chika.Tick(p, dt, jimenN); shima.Tick(p); float px = 2 * Mathf.Tan(c.fieldOfView * 0.5f * Mathf.Deg2Rad) / Mathf.Max(200, Mathf.Min(takasaGaso, 1000)); Shader.SetGlobalVector("_Gaso", new Vector4(px, 0, 0, 0)); machi.Tick(p, tsukuri, px, Tenki.yoru, Mathf.SmoothStep(0, 1, (Tenki.yoru + 0.16f) / 0.7f) * 2.2f * tomoK, nami); shizen.Tick(p, c, p.y - ch.Takasa(p.x, p.z)); hikage.Tick(p, c.transform.forward, ch, machi, shizen);
        }
    }
}
