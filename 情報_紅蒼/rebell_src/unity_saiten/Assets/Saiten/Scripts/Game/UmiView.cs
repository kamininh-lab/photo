using UnityEngine;
using UnityEngine.Rendering;

namespace Saiten
{
    /// <summary>海・陸・空</summary>
    public sealed class UmiView
    {
        public readonly GameObject root; public readonly GameObject umi, riku, sora;
        public UmiView(Shader s) { root = new GameObject("与論の西の浜"); umi = Put("海", Shima.Umi(), s, 0, 2450); riku = Put("陸と町", Shima.Riku(), s, 1, 2000); sora = Put("空", Shima.Sora(), s, 2, 2460); }
        GameObject Put(string n, Kata k, Shader s, float mode, int q) { var o = new GameObject(n); o.transform.SetParent(root.transform, false); var m = KyoView.Men(k, n); if (mode != 1) m.bounds = new Bounds(Vector3.zero, new Vector3(1, 1, 1) * 9000); o.AddComponent<MeshFilter>().sharedMesh = m; var r = o.AddComponent<MeshRenderer>(); var a = new Material(s) { name = n, renderQueue = q }; a.SetFloat("_Mode", mode); a.SetFloat("_Cull", mode == 2 ? 0 : 2); r.sharedMaterial = a; r.shadowCastingMode = ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off; return o; }
    }
}
