using UnityEngine;

namespace Hyakki
{
    /// <summary>沖の主。段 1 = 振りあげた手の、てのひらを射る。段 2 = 顔をかくした両手を、まわりこんで額を射る。段 3 = 口の中へ、最後の一本</summary>
    public sealed class Nushi : Mato
    {
        readonly Game g; readonly Transform root, dou, atama, ago, teR, teL; readonly Material mat; public int dan = 1; public int hp = 3, hpMax = 3; public float t, waza; float flash, kuti, toke, deru, hirumi; bool migi = true; public bool kuchiAki; Vector3 kyu; public bool sizumu; float warT; public const float S = 9.2f; static readonly Vector3 BA = new Vector3(0, -7, 432); Vector3 hR, hL; Quaternion qR = Quaternion.identity, qL = Quaternion.identity;
        enum W { Yasumu, Furu, Tataku, Hiku, Kao, Ana, Suu } W w = W.Yasumu;
        public Nushi(Game g)
        {
            this.g = g; var o = new GameObject("nushi") { hideFlags = HideFlags.DontSave }; root = o.transform; root.localPosition = BA; root.localScale = Vector3.one * S; root.localRotation = Quaternion.Euler(0, 180, 0); mat = Hako.Mat("Toon"); mat.SetFloat("_Hibi", 1.3f); mat.SetFloat("_HibiS", 0.9f); mat.SetFloat("_Akari", 1.25f); mat.SetFloat("_Sen", 2.2f);
            dou = Hako.Oku("nusi_do", root, mat); atama = Hako.Oku("nusi_atama", root, mat); ago = Hako.Oku("nusi_ago", atama, mat); ago.localPosition = Hako.Get("nusi_ago").pv - Hako.Get("nusi_atama").pv; teR = new GameObject("teR") { hideFlags = HideFlags.DontSave }.transform; teL = new GameObject("teL") { hideFlags = HideFlags.DontSave }.transform; foreach (var x in new[] { teR, teL }) x.SetParent(root, false); var a = Hako.Oku("nusi_te", teR, mat, true); var b = Hako.Oku("nusi_te", teL, mat); hR = M.V(4.6f, -3, 2); hL = M.V(-4.6f, -3, 2); waza = 3; Sugata();
        }
        public void Kesu() { if (root != null) Object.DestroyImmediate(root.gameObject); Object.DestroyImmediate(mat); }
        public override Vector3 Kyusho { get { return kyu; } } public override float KyuR { get { return dan == 3 ? 6.0f : 5.0f; } }
        public override bool Aki { get { return ikiteru && kyuOn; } } bool kyuOn; /// <summary>額の前の、指のすき間が開いているか</summary>
        public bool Suki { get { return w == W.Ana; } } public Vector3 Kuchi { get { return atama.TransformPoint(0, 0.45f, 1.1f); } }
        public Vector3 Kao { get { return atama.TransformPoint(0, 2, 2); } }
        public void Dan(int d) { dan = d; if (d == 2) { hp = hpMax = 2; w = W.Kao; waza = 6; } if (d == 3) { hp = hpMax = 1; w = W.Yasumu; waza = 99; } }
        public void Hiraku() { kuchiAki = true; w = W.Suu; waza = 26 * g.Kankaku; }
        public void Step(float dt)
        {
            t += dt; deru = Mathf.Min(1, deru + dt / 5); flash = Mathf.Max(0, flash - dt * 3); hirumi = Mathf.Max(0, hirumi - dt); if (sizumu) { toke = Mathf.Min(1.02f, toke + dt * 0.16f); }
            waza -= dt; Vector3 yR = M.V(4.7f, -2.6f, 2.2f), yL = M.V(-4.7f, -2.6f, 2.2f); Quaternion rR = Quaternion.identity, rL = Quaternion.identity; float k = 2.2f; kyuOn = false;
            if (!sizumu && deru >= 1) switch (w)
            {
                case W.Yasumu: if (dan == 1 && waza < 0) { w = W.Furu; waza = 7.0f * g.Kankaku; migi = !migi; g.Oto("unaru", Kao); g.Te(migi ? "右の手が、上がった。てのひらの急所を射ぬけ" : "左の手が、上がった。てのひらの急所を射ぬけ"); } break;
                case W.Furu: { var h = M.V(migi ? 3.9f : -3.9f, 5.6f + Mathf.Sin(t * 2) * 0.15f, 2.3f); if (migi) yR = h; else yL = h; if (waza < 5.6f * g.Kankaku) { kyuOn = true; kyu = (migi ? teR : teL).TransformPoint(0, 0, 0.75f); } if (waza < 1.3f) { float u = Mathf.Sin(t * 40) * 0.05f; if (migi) { yR += M.V(u, 0.5f, -0.7f); rR = Quaternion.Euler(-24, 0, 0); } else { yL += M.V(u, 0.5f, -0.7f); rL = Quaternion.Euler(-24, 0, 0); } } if (waza < 0) { w = W.Tataku; waza = 1.4f; } break; }
                case W.Tataku: { k = 7; var h = M.V(migi ? 3.0f : -3.0f, 0.4f, 5.2f); var r = Quaternion.Euler(82, 0, 0); if (migi) { yR = h; rR = r; } else { yL = h; rL = r; } if (waza < 0.95f && warT <= 0) { warT = 2; g.Oonami((migi ? teR : teL).position); } if (waza < 0) { w = W.Yasumu; waza = 3.6f * g.Kankaku; } break; }
                case W.Hiku: k = 3; if (waza < 0) { w = dan == 2 ? W.Kao : W.Yasumu; waza = dan == 2 ? 9 : 2.6f; } break;
                case W.Kao: yR = M.V(1.15f, 7.2f, 3.5f); yL = M.V(-1.15f, 7.2f, 3.5f); rR = Quaternion.Euler(0, 180, -12); rL = Quaternion.Euler(0, 180, 12); k = 3; kyuOn = true; kyu = atama.TransformPoint(0, 2.72f, 2.0f); if (waza < 0) { w = W.Ana; waza = 6.5f; g.Te("指のすき間が、ひらいた"); g.HiwoHaku(Kao, 2); } break;
                case W.Ana: yR = M.V(2.7f, 6.8f, 3.1f); yL = M.V(-2.7f, 6.8f, 3.1f); rR = Quaternion.Euler(0, 150, -18); rL = Quaternion.Euler(0, 210, 18); k = 2.4f; kyuOn = true; kyu = atama.TransformPoint(0, 2.72f, 2.0f); if (waza < 0) { w = W.Kao; waza = 9; } break;
                case W.Suu: yR = M.V(4.6f, 2.2f, 2.6f); yL = M.V(-4.6f, 2.2f, 2.6f); rR = Quaternion.Euler(0, -25, -20); rL = Quaternion.Euler(0, 25, 20); kyuOn = true; kyu = Kuchi; if (M.R() < dt * 60) { var q = M.Ball(34); q.z = -Mathf.Abs(q.z) - 10; g.fx.Add(1, kyu + q, -q * 1.4f, 0.7f, 2.4f, 0.6f, new Color(0.8f, 0.3f, 1.2f, 0)); } if (waza < 0) { waza = 26 * g.Kankaku; g.Oonami(M.V(0, 0, 400)); } break;
            }
            warT -= dt; kuti = Mathf.Lerp(kuti, kuchiAki ? 1 : w == W.Hiku || hirumi > 0 ? 0.55f : 0.06f + 0.04f * Mathf.Sin(t), M.K(2.4f, dt)); hR = Vector3.Lerp(hR, yR, M.K(k, dt)); hL = Vector3.Lerp(hL, yL, M.K(k, dt)); qR = Quaternion.Slerp(qR, rR, M.K(k, dt)); qL = Quaternion.Slerp(qL, rL, M.K(k, dt)); Sugata();
        }
        void Sugata()
        {
            float d = M.Ss(0, 1, deru), b = Mathf.Sin(t * 0.7f); root.localPosition = BA + Vector3.up * (-80 * (1 - d) + b * 0.8f - (sizumu ? toke * 30 : 0)); dou.localRotation = Quaternion.Euler(b * 1.5f, 0, Mathf.Sin(t * 0.45f) * 1.5f); atama.localPosition = Hako.Get("nusi_atama").pv + Vector3.up * b * 0.06f; atama.localRotation = Quaternion.Euler(4 - kuti * 15 - hirumi * 8, Mathf.Sin(t * 0.5f) * 5, Mathf.Sin(t * 0.37f) * 3); ago.localRotation = Quaternion.Euler(kuti * 42, 0, 0); teR.localPosition = hR; teR.localRotation = qR; teL.localPosition = hL; teL.localRotation = qL; mat.SetFloat("_Toke", toke); mat.SetColor("_Flash", new Color(0.95f, 0.55f, 1.05f, flash * 0.4f));
            tama.Clear(); if (!ikiteru) return; void T(Vector3 c, float r, int q) { tama.Add(new Tama(c, r, q)); }
            if (kyuOn) { T(kyu, KyuR, 0); g.fx.Now(6, kyu, KyuR * 1.35f * (1 + 0.05f * Mathf.Sin(t * 6)), new Color(1.3f, 0.14f, 0.62f, 1)); g.fx.Now(0, kyu, KyuR * 3.2f, new Color(0.7f, 0.07f, 0.36f, 0)); }
            foreach (var h in new[] { teR, teL }) { T(h.TransformPoint(0, 0, -0.1f), 9.5f, 2); T(h.TransformPoint(0, 2.1f, 0.2f), 7, 2); T(h.TransformPoint(0, -2.4f, -0.5f), 6.5f, 2); } T(atama.TransformPoint(0, 2.4f, 0), 15, 2); if (!kuchiAki) T(atama.TransformPoint(0, 0.7f, 0.2f), 12, 2); T(root.TransformPoint(0, 1.6f, -0.4f), 30, 2);
        }
        public override bool Ataru(Tama q, Vector3 p, Vector3 d, bool tsuyoi)
        {
            if (q.k != 0) { g.fx.Hajiku(p, d); g.Oto("katai", p); return false; } if (dan == 3) { g.KuchiHe(); return true; }
            if (!tsuyoi) { g.fx.Hajiku(p, d); flash = 0.4f; g.Te("浅い。いっぱいまで引きしぼれ"); return false; } hp--; flash = 1; hirumi = 2; g.fx.Nuku(p, d, 4); w = W.Hiku; waza = 2.2f; g.Itai(this, p); if (hp <= 0) { if (dan == 1) g.NushiDan(2); else if (dan == 2) g.NushiDan(3); } return false;
        }
        /// <summary>もう海から出た姿で始める（結びの場面）</summary>
        public void Detekita() { deru = 1; kuchiAki = true; kuti = 1; Sugata(); }
        public void Hajikeru() { ikiteru = false; sizumu = true; for (int i = 0; i < 9; i++) g.fx.Nuku(atama.TransformPoint(M.R(-2, 2), M.R(-3, 3), M.R(0, 2)), -Vector3.forward, 5); }
    }
}
