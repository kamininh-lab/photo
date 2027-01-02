#if !UNITY_WEBGL || UNITY_EDITOR
using UnityEngine;

namespace Raji
{
    /// <summary>Unity の画面の中で ▶ を押した時の操作。矢印で車と役をえらぶ、Z でわたす、Space で時を止める</summary>
    public static class EditorKeys
    {
        static Vector3 mae;
        public static void Fill(float[] a)
        {
            float W = Mathf.Max(1, Screen.width), H = Mathf.Max(1, Screen.height), k = W / H, vw, vh; if (k >= 16f / 9) { vh = 360; vw = Mathf.Min(800, Mathf.Round(360 * k)); } else if (k >= 1) { vw = 640; vh = Mathf.Round(640 / k); } else if (k > .5625f) { vh = 640; vw = Mathf.Round(640 * k); } else { vw = 360; vh = Mathf.Min(800, Mathf.Round(360 / k)); }
            var m = Input.mousePosition; System.Array.Clear(a, 0, a.Length); a[0] = m.x / W * vw; a[1] = (1 - m.y / H) * vh; a[2] = B(Input.GetMouseButton(0)); a[3] = B(Input.GetMouseButtonDown(0)); a[4] = B(Input.GetMouseButtonUp(0)); a[6] = B(Input.GetMouseButtonDown(1)); a[7] = B((m - mae).sqrMagnitude > .2f); mae = m;
            a[8] = K(KeyCode.LeftArrow); a[9] = D(KeyCode.LeftArrow); a[10] = K(KeyCode.RightArrow); a[11] = D(KeyCode.RightArrow); a[12] = D(KeyCode.UpArrow); a[13] = D(KeyCode.DownArrow); a[14] = Mathf.Max(D(KeyCode.Z), D(KeyCode.Return)); a[27] = D(KeyCode.Space); for (int i = 0; i < 6; i++) if (Input.GetKeyDown(KeyCode.Alpha1 + i)) a[28] = i + 1; a[29] = D(KeyCode.V); a[30] = D(KeyCode.X); a[31] = D(KeyCode.C); a[15] = D(KeyCode.Backspace); a[16] = D(KeyCode.Q); a[17] = Mathf.Max(D(KeyCode.Escape), D(KeyCode.P)); a[18] = D(KeyCode.M); a[19] = a[10] - a[8]; a[20] = vw; a[21] = vh; a[24] = D(KeyCode.E); a[25] = K(KeyCode.UpArrow); a[26] = K(KeyCode.DownArrow);
        }
        static float B(bool b) { return b ? 1 : 0; } static float K(KeyCode k) { return B(Input.GetKey(k)); } static float D(KeyCode k) { return B(Input.GetKeyDown(k)); }
    }
}
#endif
