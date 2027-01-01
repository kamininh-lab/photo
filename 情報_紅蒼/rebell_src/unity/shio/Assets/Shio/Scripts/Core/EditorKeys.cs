#if !UNITY_WEBGL || UNITY_EDITOR
using UnityEngine;

namespace Shio
{
    /// <summary>Unity の画面の中で ▶ を押した時の操作。Game の画面をクリックし、Enter で始める（1〜6 でその場から、Esc で矢印を放す）</summary>
    public static class EditorKeys
    {
        static int held; static bool on; static float kx, ky;
        /// <summary>押しはじめはゆっくり、押しつづけると速く。放せばすぐ止まる</summary>
        static float Ramp(ref float v, int want, float top, float dt) { v = want == 0 ? 0 : Mathf.MoveTowards(v * want > 0 ? v : want * 0.25f, want, dt / 0.30f); return v * top * dt; }
        static bool D(KeyCode a) { return Input.GetKey(a); }
        public static void Fill(float[] to, float dt)
        {
            if (Boot.I == null) return;
            for (int i = 0; i < World.AREAS; i++) if (Input.GetKeyDown(KeyCode.Alpha1 + i)) Go(i);
            if (Input.GetKeyDown(KeyCode.Return)) Go(0);
            if (Input.GetKeyDown(KeyCode.Escape)) Cursor.lockState = CursorLockMode.None;
            if (!on) return;
            bool lk = Cursor.lockState == CursorLockMode.Locked; if (!lk && Input.GetMouseButtonDown(0)) Cursor.lockState = CursorLockMode.Locked;
            to[0] = (D(KeyCode.D) ? 1 : 0) - (D(KeyCode.A) ? 1 : 0); to[1] = (D(KeyCode.W) ? 1 : 0) - (D(KeyCode.S) ? 1 : 0); to[2] = Ramp(ref kx, (D(KeyCode.RightArrow) ? 1 : 0) - (D(KeyCode.LeftArrow) ? 1 : 0), 2.2f, dt); to[3] = Ramp(ref ky, (D(KeyCode.DownArrow) ? 1 : 0) - (D(KeyCode.UpArrow) ? 1 : 0), 1.3f, dt);
            if (lk) { to[2] += Input.GetAxisRaw("Mouse X") * 0.045f; to[3] -= Input.GetAxisRaw("Mouse Y") * 0.032f; }
            int h = 0; if (D(KeyCode.J) || lk && Input.GetMouseButton(0)) h |= Cmd.LIGHT; if (D(KeyCode.K) || lk && Input.GetMouseButton(1)) h |= Cmd.HEAVY; if (D(KeyCode.Space)) h |= Cmd.JUMP; if (D(KeyCode.LeftShift) || D(KeyCode.L)) h |= Cmd.DODGE; if (D(KeyCode.R) || lk && Input.GetMouseButton(2)) h |= Cmd.LOCK; if (D(KeyCode.F) || D(KeyCode.E)) h |= Cmd.KICK; if (D(KeyCode.Q)) h |= Cmd.BLUE; if (D(KeyCode.V)) h |= Cmd.CENTER;
            to[5] = h & ~held; to[6] = h; held = h;
        }
        static void Go(int a) { on = true; Boot.I.Call("{\"k\":\"start\",\"level\":1,\"area\":" + a + "}"); Cursor.lockState = CursorLockMode.Locked; }
    }
}
#endif
