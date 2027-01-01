using UnityEngine;
using UnityEngine.Rendering;

namespace Saiten
{
    /// <summary>腹の中の機関室の、見える形と光。中にいる間だけ出す</summary>
    public sealed class KikanView
    {
        public readonly Kikan g; public readonly GameObject root; public readonly Material mat; readonly Transform[] ugoku; readonly Atari a; public readonly GameObject[] mono; float ro = 1;
        public KikanView(Kikan g, Atari a, Shader s, Texture2D mon)
        {
            this.g = g; this.a = a; mat = new Material(s) { name = "機関室" }; mat.SetTexture("_Tex", mon); mat.SetVector(KyoView.IRO, new Vector4(1.12f, 0.88f, 0.78f, 1)); root = new GameObject("機関室"); ugoku = new Transform[g.bu.Count]; mono = new GameObject[g.bu.Count]; for (int i = 0; i < g.bu.Count; i++) { var b = g.bu[i]; var o = new GameObject(b.name); o.transform.SetParent(root.transform, false); o.AddComponent<MeshFilter>().sharedMesh = KyoView.Men(b.k, b.name); var m = o.AddComponent<MeshRenderer>(); m.sharedMaterial = mat; m.shadowCastingMode = ShadowCastingMode.Off; m.receiveShadows = false; m.lightProbeUsage = LightProbeUsage.Off; m.reflectionProbeUsage = ReflectionProbeUsage.Off; mono[i] = o; if (b.bone > Atari.JI) ugoku[i] = o.transform; } root.SetActive(false);
        }
        static void Hi(int i, Vector3 p, float r, Color c, float k) { Yoru.hiP[i] = new Vector4(p.x, p.y, p.z, r); Yoru.hiC[i] = new Vector4(c.r * k, c.g * k, c.b * k, 1); }
        public void Tick(Sekai w, float time, float dt)
        {
            if (root.activeSelf != w.naka) root.SetActive(w.naka); if (!w.naka) return; for (int i = 0; i < ugoku.Length; i++) if (ugoku[i] != null) { var d = a.dai[g.bu[i].bone - Atari.JI - 1]; ugoku[i].SetPositionAndRotation(KyoView.U(d.w), new Quaternion(d.g.x, d.g.y, d.g.z, d.g.w)); } else if (g.bu[i].kesu) mono[i].SetActive(w.nanido < 2);
            mat.SetVector(KyoView.KYO, new Vector4(time, 0.9f, 1, 0)); mat.SetVector(KyoView.KYO2, Vector4.zero); ro = Mathf.Lerp(ro, g.ro, 1 - Mathf.Exp(-dt * 4)); Yoru.ro = ro; float f = ro * (0.92f + 0.08f * Mathf.Sin(time * 7.1f) * Mathf.Sin(time * 4.3f));
            Hi(0, new Vector3(0, -7.5f, 25), 27, new Color(1.0f, 0.36f, 0.13f), 1.9f * f); var o = KyoView.U(w.o.p); int n = 0; float best = 1e9f; for (int i = 0; i < Kikan.TOMOSHIBI.Length; i++) { float d = (KyoView.U(Kikan.TOMOSHIBI[i]) - o).sqrMagnitude; if (d < best) { best = d; n = i; } } Hi(1, KyoView.U(Kikan.TOMOSHIBI[n]) - Vector3.up * 0.3f, 13, new Color(1.0f, 0.70f, 0.42f), 1.05f); Hi(2, new Vector3(0, 5, 67.2f), 15, new Color(1.0f, 0.12f, 0.36f), g.jiku.koware ? 0.15f : 1.15f + 0.15f * Mathf.Sin(time * 2)); if (g.senko) { bool m = g.magari; var p = m ? KyoView.U(g.magariP) : new Vector3(-Kikan.KABE_X + 0.8f, Kikan.SENKO_Y, Kikan.SENKO_Z); Hi(3, p, m ? 8 : 7, new Color(1.0f, 0.30f, 0.26f), m ? 1.6f : 1.1f); } else Hi(3, o, 1, Color.black, 0);
        }
    }
}
