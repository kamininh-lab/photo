using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>場面に置く物を作る、小さな道具。材料（塗り方）と、形を持つ GameObject</summary>
    public static class Prop
    {
        public static Shader toon; static readonly List<Object> own = new List<Object>();
        public static readonly int TINT = Shader.PropertyToID("_Tint"), GLOW = Shader.PropertyToID("_Glow"), FLAP = Shader.PropertyToID("_Flap"), CUT = Shader.PropertyToID("_Cut"), NEAR = Shader.PropertyToID("_Near");
        public static Material Mat(Color tint, float glow = 0, Texture tex = null, bool cut = false, float gloss = 0.15f, float rim = 0.6f)
        {
            var m = new Material(toon) { hideFlags = HideFlags.HideAndDontSave }; own.Add(m); m.SetTexture("_Tex", tex != null ? tex : Texture2D.whiteTexture); m.SetColor(TINT, tint); m.SetFloat(GLOW, glow); m.SetFloat("_Gloss", gloss); m.SetFloat("_Rim", rim); if (cut) { m.EnableKeyword("_CUT"); m.SetFloat("_CutOn", 1); m.SetFloat(CUT, 0.5f); m.SetShaderPassEnabled("RyuguOcc", false); } return m;
        }
        /// <summary>泳ぐ人とカメラのあいだに入ったら、人の見える分だけ、すける</summary>
        public static Material Clear(Material m) { m.EnableKeyword("_DOOR"); m.SetFloat(NEAR, 1); return m; }
        public static Transform Make(string name, Mesh mesh, Material mat, Transform parent, Vector3 p, Quaternion q, float s = 1)
        {
            var g = new GameObject(name) { hideFlags = HideFlags.DontSave }; var t = g.transform; t.SetParent(parent, false); t.localPosition = p; t.localRotation = q; t.localScale = Vector3.one * s; if (mesh == null) return t;
            g.AddComponent<MeshFilter>().sharedMesh = mesh; var r = g.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; r.lightProbeUsage = UnityEngine.Rendering.LightProbeUsage.Off; r.reflectionProbeUsage = UnityEngine.Rendering.ReflectionProbeUsage.Off; return t;
        }
        public static void Clear() { foreach (var o in own) Kill(o); own.Clear(); }
        public static void Kill(Object o) { if (o == null) return; if (Application.isPlaying) Object.Destroy(o); else Object.DestroyImmediate(o); }
    }
}
