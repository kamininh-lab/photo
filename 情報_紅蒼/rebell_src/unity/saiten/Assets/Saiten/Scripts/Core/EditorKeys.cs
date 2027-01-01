#if !UNITY_WEBGL || UNITY_EDITOR
using UnityEngine;

namespace Saiten
{
    /// <summary>
    /// Unity の画面の中で ▶ を押した時の操作（書き出した物では、ページの input.js が受けもつ）。Game の画面をクリックし、Enter で始める。
    /// WASD 歩く・登る／マウス 見まわす／Space 跳ぶ／左クリック・J コンパス／右クリック・K チョーク／F 定規／Shift かわす・つかまる／Q 巨人を見る／V 背中へ／Esc 矢印を放す
    /// </summary>
    public static class EditorKeys
    {
        static float kx, ky; static float Ramp(ref float v, int want, float top, float dt) { v = want == 0 ? 0 : Mathf.MoveTowards(v * want > 0 ? v : want * 0.25f, want, dt / 0.30f); return v * top * dt; }
        static bool D(KeyCode a) { return Input.GetKey(a); }
        static readonly KeyCode[][] K = { new[] { KeyCode.Space }, new[] { KeyCode.Mouse0, KeyCode.J, KeyCode.X }, new[] { KeyCode.Mouse1, KeyCode.K }, new[] { KeyCode.F }, new[] { KeyCode.LeftShift, KeyCode.RightShift, KeyCode.L }, new[] { KeyCode.Q }, new[] { KeyCode.V, KeyCode.Mouse2 } };
        public static void Fill(float[] to, float dt)
        {
            if (Boot.I == null) return; if (Input.GetKeyDown(KeyCode.Escape)) Cursor.lockState = CursorLockMode.None;
            bool lk = Cursor.lockState == CursorLockMode.Locked; if (!lk && Input.GetMouseButtonDown(0)) { Cursor.lockState = CursorLockMode.Locked; return; }
            to[0] = (D(KeyCode.D) ? 1 : 0) - (D(KeyCode.A) ? 1 : 0); to[1] = (D(KeyCode.W) ? 1 : 0) - (D(KeyCode.S) ? 1 : 0); to[2] = Ramp(ref kx, (D(KeyCode.RightArrow) ? 1 : 0) - (D(KeyCode.LeftArrow) ? 1 : 0), 2.2f, dt); to[3] = Ramp(ref ky, (D(KeyCode.DownArrow) ? 1 : 0) - (D(KeyCode.UpArrow) ? 1 : 0), 1.5f, dt);
            if (lk) { to[2] += Input.GetAxisRaw("Mouse X") * 0.045f; to[3] -= Input.GetAxisRaw("Mouse Y") * 0.032f; } int p = 0, h = 0; for (int i = 0; i < K.Length; i++) foreach (var c in K[i]) { bool mouse = c >= KeyCode.Mouse0 && c <= KeyCode.Mouse2; if (mouse && !lk) continue; if (Input.GetKeyDown(c)) p |= 1 << i; if (Input.GetKey(c)) h |= 1 << i; } to[5] = p; to[6] = h;
        }
    }
}
#endif
