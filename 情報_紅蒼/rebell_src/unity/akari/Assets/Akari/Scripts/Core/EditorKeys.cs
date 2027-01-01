#if !UNITY_WEBGL || UNITY_EDITOR
using UnityEngine;

namespace Akari
{
    /// <summary>Unity の画面の中で ▶ を押した時の操作。WASD 向き／Space・J 紅（たたむ）／F・K 指笛／矢印 見まわす／V 前を向く</summary>
    public static class EditorKeys
    {
        static bool D(KeyCode a) { return Input.GetKey(a); }
        public static void Fill(float[] to, float dt)
        {
            if (Boot.I == null) return; to[0] = (D(KeyCode.D) ? 1 : 0) - (D(KeyCode.A) ? 1 : 0); to[1] = (D(KeyCode.W) ? 1 : 0) - (D(KeyCode.S) ? 1 : 0); to[2] = ((D(KeyCode.RightArrow) ? 1 : 0) - (D(KeyCode.LeftArrow) ? 1 : 0)) * dt * 1.6f; to[3] = ((D(KeyCode.DownArrow) ? 1 : 0) - (D(KeyCode.UpArrow) ? 1 : 0)) * dt;
            int p = 0, h = 0; if (D(KeyCode.Space) || D(KeyCode.J)) h |= 1; if (Input.GetKeyDown(KeyCode.F) || Input.GetKeyDown(KeyCode.K)) p |= 2; if (Input.GetKeyDown(KeyCode.V)) p |= 4; to[5] = p; to[6] = h;
        }
    }
}
#endif
