using UnityEngine;

namespace Ryugu
{
    /// <summary>ウミガメ 1 匹の姿。羽ばたきの速さと大きさを受けとって、形を曲げる。どこへ泳ぐかは、別の役（Guide など）が Transform を動かす</summary>
    [ExecuteAlways]
    public sealed class Turtle : MonoBehaviour
    {
        public Shader shader; public Color tint = Color.white; [Range(0, 1)] public float effort = 0.6f; public float phase; /** すかして消す割合（カメラのすぐ前に来たとき。0 = 見える） */ [System.NonSerialized] public float gone; bool door; static readonly int GONE = Shader.PropertyToID("_Gone");
        Material mat; GameObject body; float amp; static readonly int FLAP = Shader.PropertyToID("_Flap");
        void OnEnable() { if (shader == null) return; mat = new Material(shader) { hideFlags = HideFlags.HideAndDontSave }; mat.SetTexture("_Tex", TurtleShape.Picture); mat.SetColor("_Tint", tint); mat.SetFloat("_Gloss", 0.35f); mat.SetFloat("_Rim", 0.9f); mat.SetFloat("_Ref", 8); body = new GameObject("Body") { hideFlags = HideFlags.HideAndDontSave }; body.transform.SetParent(transform, false); body.AddComponent<MeshFilter>().sharedMesh = TurtleShape.Mesh; var r = body.AddComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false; Apply(); }
        void OnDisable() { Kill(body); Kill(mat); }
        static void Kill(Object o) { if (o == null) return; if (Application.isPlaying) Destroy(o); else DestroyImmediate(o); }
        void LateUpdate() { if (Application.isPlaying) { float dt = Time.deltaTime; amp = Mathx.Damp(amp, effort, 0.35f, dt); phase = Mathf.Repeat(phase + dt * (1.1f + 2.4f * amp), Mathf.PI * 2); } else amp = effort; Apply(); }
        void Apply() { if (mat == null) return; bool on = gone > 0.004f; if (on != door) { door = on; if (on) mat.EnableKeyword("_DOOR"); else mat.DisableKeyword("_DOOR"); } if (on) mat.SetFloat(GONE, gone); mat.SetVector(FLAP, new Vector4(phase, 0.16f + 0.62f * amp, 0.10f + 0.24f * amp, 0.10f * (1 - amp))); }
    }
}
