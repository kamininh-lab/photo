using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>光へ向かって上がっていく場面のカメラ。はじめは、置いてきた願いの灯が うしろに見える。さいごは、二人の下から、明るい水面を見あげる</summary>
    public sealed class RiseTests
    {
        const float LAST = 6.7f; static Level L; static Vector3 c0;
        [OneTimeSetUp] public void Make() { L = new Level(); c0 = L.hall + new Vector3(0, 9, -3); }
        static Vector3 On(View v, Vector3 p, float wide) { var q = Quaternion.Inverse(Quaternion.LookRotation(v.at - v.eye)) * (p - v.eye); float k = Mathf.Abs(q.z) * Mathf.Tan(v.fov * 0.5f * Mathf.Deg2Rad); return new Vector3(q.x / k / wide, q.y / k, q.z); }
        static Vector3 Mid(float t) { return c0 + Vector3.up * Director.RISE * t; }

        [Test] public void 二人とカメが_ずっと画面の中にいる([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            for (float t = 0; t <= LAST; t += 0.1f)
            {
                var v = Director.Rise(t, c0); foreach (var p in new[] { Mid(t) + new Vector3(-0.6f, 0.65f, 0), Mid(t) + new Vector3(0.6f, 0.65f, 0), Mid(t) + new Vector3(-0.6f, -0.7f, 0), Mid(t) + new Vector3(0.6f, -0.7f, 0), Director.RiseTurtle(t, c0) }) { var q = On(v, p, wide); Assert.Greater(q.z, 1.8f); Assert.Less(Mathf.Abs(q.x), 0.86f, t.ToString("0.0") + " 秒 " + q); Assert.Less(Mathf.Abs(q.y), 0.92f, t.ToString("0.0") + " 秒 " + q); }
            }
        }
        [Test] public void はじめは_うしろに_願いの灯が見える()
        {
            var lamp = Palace.Places(L); for (float t = 0; t < 1.2f; t += 0.2f) { var v = Director.Rise(t, c0); int n = 0; foreach (var p in lamp) { var q = On(v, p, 16f / 9); if (q.z > 0 && Mathf.Abs(q.x) < 0.95f && Mathf.Abs(q.y) < 0.95f) n++; } Assert.GreaterOrEqual(n, 7, t.ToString("0.0") + " 秒"); }
        }
        [Test] public void 白くなる前に_明るい水面を見あげる()
        {
            for (float t = 4.4f; t <= LAST; t += 0.1f) { var d = Director.Rise(t, c0); var f = (d.at - d.eye).normalized; Assert.Greater(f.y, 0.55f, t.ToString("0.0")); Assert.Greater(f.z, 0.2f, "日の光のさす側を見る"); }
        }
        // 女の子を、下からのぞきこむ絵にはしない：カメラが下へ回ったら、体をカメラのほうへたおして、いつも正面から写す
        [Test] public void 下へ回っても_二人は_正面から写す()
        {
            for (float t = 0; t <= LAST; t += 0.1f) for (int i = 0; i < 2; i++) { var p = Mid(t) + new Vector3(i == 0 ? -0.6f : 0.6f, 0, 0); var to = (Director.Rise(t, c0).eye - p).normalized; Assert.Less(-Vector3.Dot(to, Director.RiseBody(t, i).normalized), 0.12f, t.ToString("0.0") + " 秒：足のほうから見ている"); }
        }
        [Test] public void カメラは_岩に入らず_止まらず_急にふり回さない()
        {
            const float H = 0.05f; for (float t = H; t <= LAST; t += H) { var v = Director.Rise(t, c0); var u = Director.Rise(t - H, c0); Assert.Greater(L.world.Dist(v.eye), 0.5f, t.ToString("0.0")); Assert.Less(Vector3.Angle(u.at - u.eye, v.at - v.eye) / H, 38, t.ToString("0.0")); Assert.Greater((v.eye - Mid(t) - (u.eye - Mid(t - H))).magnitude / H, 0.05f, t.ToString("0.0") + " 秒：二人から見て、止まっている"); }
        }
    }
}
