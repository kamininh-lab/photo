using UnityEngine;

namespace Ryugu
{
    /// <summary>カメラのすぐ前に来た物（カメと、その背の人など）を、すかして消す決まり。うしろから近すぎる絵にならないように</summary>
    public static class Veil
    {
        /// <summary>a から b までの長い体が、目 e からどれだけ近いか。lo より近い = 1（見えない）, hi より遠い = 0（ふつうに見える）</summary>
        public static float Of(Vector3 e, Vector3 a, Vector3 b, float lo, float hi)
        {
            var v = b - a; float l = v.sqrMagnitude, u = l < 1e-6f ? 0 : Mathf.Clamp01(Vector3.Dot(e - a, v) / l); return 1 - Mathx.Step(lo, hi, (a + v * u - e).magnitude);
        }
    }
}
