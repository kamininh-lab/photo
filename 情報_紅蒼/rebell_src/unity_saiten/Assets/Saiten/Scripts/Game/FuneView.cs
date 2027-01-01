using UnityEngine;
using UnityEngine.Rendering;

namespace Saiten
{
    /// <summary>始まりの海の、帝国の船と鎖。場面に出ている間だけ、形を出す</summary>
    public sealed class FuneView
    {
        public readonly Fune f; public readonly GameObject root; readonly Transform[] fune = new Transform[Fune.KAZU]; readonly Transform[] naga = new Transform[4], mijika = new Transform[4]; readonly Material mat;
        public FuneView(Fune f, Shader s, Texture2D mon)
        {
            this.f = f; mat = new Material(s) { name = "船" }; mat.SetTexture("_Tex", mon); mat.SetVector(KyoView.IRO, new Vector4(1, 1, 1, 0)); root = new GameObject("帝国の船"); for (int i = 0; i < Fune.KAZU; i++) fune[i] = Put("船_" + (i + 1), KyoView.Men(f.hontai[i], "船_" + (i + 1))); Mesh a = KyoView.Men(f.kusariN, "鎖"), b = KyoView.Men(f.kusariK, "切れた鎖"); for (int i = 0; i < 4; i++) { naga[i] = Put("鎖_" + i, a); mijika[i] = Put("切れた鎖_" + i, b); } root.SetActive(false);
        }
        Transform Put(string n, Mesh m) { var o = new GameObject(n); o.transform.SetParent(root.transform, false); o.AddComponent<MeshFilter>().sharedMesh = m; var r = o.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off; return o.transform; }
        static Quaternion G(Q4 q) { return new Quaternion(q.x, q.y, q.z, q.w); }
        public void Tick(float time)
        {
            if (root.activeSelf != f.on) root.SetActive(f.on); if (!f.on) return; mat.SetVector(KyoView.KYO, new Vector4(time, f.hi, 0, 0)); mat.SetVector(KyoView.KYO2, Vector4.zero); for (int i = 0; i < Fune.KAZU; i++) { f.Sugata(i, out var o, out var g); fune[i].SetPositionAndRotation(KyoView.U(o), G(g)); }
            for (int i = 0; i < 4; i++) { f.Kusari(i >> 1, i & 1, out var o, out var g, out bool n); var t = n ? naga[i] : mijika[i]; t.SetPositionAndRotation(KyoView.U(o), G(g)); if (naga[i].gameObject.activeSelf != n) naga[i].gameObject.SetActive(n); if (mijika[i].gameObject.activeSelf == n) mijika[i].gameObject.SetActive(!n); }
        }
    }
}
