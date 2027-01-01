using NUnit.Framework;
using UnityEditor;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>はじまりの海。題の画面でうかんでいた二人が、もぐって、波の下を走り、開聞岳の前でとび出す</summary>
    public sealed class DawnTests
    {
        const float END = Director.LEAP + 1.2f;    // ここで、会話の顔のカメラへ切りかわる
        static Vector3 On(View v, Vector3 p, float wide) { var q = Quaternion.Inverse(Quaternion.LookRotation(v.at - v.eye)) * (p - v.eye); float k = q.z * Mathf.Tan(v.fov * 0.5f * Mathf.Deg2Rad); return new Vector3(q.x / k / wide, q.y / k, q.z); }
        static Vector3 Up(Vector3 p, float h) { return new Vector3(p.x, Shore.Y + h, p.z); }
        /// <summary>頭のてっぺん（腰から 0.72 m 上）</summary>
        static Vector3 Head(float t, int who) { return Up(Director.Wake(t, who), 0.72f - Director.Deep(t, who)); }

        [Test] public void カメラは_波にもぐらない() { for (float t = 0; t <= END; t += 0.05f) Assert.Greater(Director.Dawn(t).eye.y, Shore.Y + 0.33f, t.ToString("0.00") + " 秒"); }
        [Test] public void 波のすぐ上を_速く進む_もどらない()
        {
            float top = 0, low = 9; var d = (Director.Wake(Director.LEAP, 0) - Director.Wake(0, 0)).normalized; Vector3 was = Director.Dawn(0).eye; for (float t = 0.05f; t <= Director.LEAP; t += 0.05f) { var e = Director.Dawn(t).eye; float v = Vector3.Dot(e - was, d) / 0.05f; Assert.Greater(v, -0.01f, t.ToString("0.00") + " 秒：もどっている"); top = Mathf.Max(top, v); low = Mathf.Min(low, e.y - Shore.Y); was = e; }
            Assert.Greater(top, 14, "いちばん速い時（m/秒）"); Assert.Less(low, 0.6f, "いちばん低い時の、波からの高さ（m）"); Assert.Greater((Director.Dawn(Director.LEAP).eye - Director.Dawn(0).eye).magnitude, 24, "進んだ長さ（m）");
        }
        [Test] public void 走る二人の跡が_ずっと絵の中にある([Values(844f / 390, 16f / 9, 4f / 3)] float wide) { for (float t = 0; t <= Director.LEAP; t += 0.05f) for (int i = 0; i < 2; i++) { var p = On(Director.Dawn(t), Up(Director.Wake(t, i), 0), wide); Assert.Greater(p.z, 2, t.ToString("0.00") + " 秒"); Assert.Less(Mathf.Abs(p.x), 0.6f, t.ToString("0.00") + " 秒 " + p); Assert.Greater(p.y, -0.8f, t.ToString("0.00") + " 秒 " + p); } }
        [Test] public void とび出した二人が_大きく写る([Values(844f / 390, 16f / 9, 4f / 3)] float wide)
        {
            for (float t = Director.LEAP; t <= END; t += 0.05f) for (int i = 0; i < 2; i++) { var p = On(Director.Dawn(t), Head(t, i), wide); if (Director.Deep(t, i) > 0.72f) continue; Assert.Less(Mathf.Abs(p.x), 0.7f, t.ToString("0.00") + " 秒 " + p); Assert.Less(Mathf.Abs(p.y), 0.86f, t.ToString("0.00") + " 秒 " + p); }
            float big = 0; for (float t = Director.LEAP; t <= END; t += 0.02f) big = Mathf.Max(big, (On(Director.Dawn(t), Head(t, 0), wide).y - On(Director.Dawn(t), Up(Director.Wake(t, 0), 0), wide).y) / 2); Assert.Greater(big, 0.33f, "紅の、水の上に出た体の高さ（画面の高さ = 1）");
        }
        [Test] public void 開聞岳のてっぺんが_ずっと絵の中にある([Values(844f / 390, 16f / 9, 4f / 3)] float wide) { for (float t = 0; t <= END; t += 0.05f) { var p = On(Director.Dawn(t), new Vector3(192, Shore.Y + 36.3f, -46), wide); Assert.Less(Mathf.Abs(p.x), 0.5f, t.ToString("0.00") + " 秒 " + p); Assert.Less(p.y, 0.85f, t.ToString("0.00") + " 秒 " + p); } }

        [Test] public void うかぶ_もぐる_とび出す_またうかぶ()
        {
            Assert.AreEqual(0.40f, Director.Deep(0, 0), 0.001f); Assert.AreEqual(0.40f, Director.Deep(0, 1), 0.001f); for (float t = 0.6f; t <= Director.LEAP; t += 0.05f) for (int i = 0; i < 2; i++) Assert.Greater(Director.Deep(t, i), 1.5f, t.ToString("0.00") + " 秒：頭が、水の上に見えている");
            float k = 9, a = 9; for (float t = Director.LEAP; t < END; t += 0.01f) { k = Mathf.Min(k, Director.Deep(t, 0)); a = Mathf.Min(a, Director.Deep(t, 1)); } Assert.Less(k, -0.45f, "紅は、腰が水の上に出るほど、高くとぶ"); Assert.Less(a, -0.05f, "蒼も、腰まで出る"); Assert.Less(k, a - 0.25f, "紅のほうが高い");
            for (int i = 0; i < 2; i++) { for (float t = 0; t < 6; t += 1 / 60f) Assert.Less(Mathf.Abs(Director.Deep(t + 1 / 60f, i) - Director.Deep(t, i)), 0.22f, t.ToString("0.00") + " 秒：とんで見える"); Assert.AreEqual(0.40f, Director.Deep(5, i), 0.02f, "おわりは、うかぶ深さ"); }
        }
        [Test] public void 走りおわった所は_会話のときの場所() { Assert.Less((Director.Wake(9, 0) - new Vector3(0, 0, 0.50f)).magnitude, 0.001f); Assert.Less((Director.Wake(9, 1) - new Vector3(0.28f, 0, -0.60f)).magnitude, 0.001f); }
        [Test] public void とび出したあとは_こちらを向く() { for (int i = 0; i < 2; i++) { Assert.AreEqual(0, Director.Spin(0, i), 0.01f); Assert.AreEqual(180, Mathf.Abs(Director.Spin(Director.LEAP - 0.2f, i)), 0.01f, "走るあいだは、開聞岳のほうを向く"); Assert.AreEqual(360, Mathf.Abs(Director.Spin(END, i)), 0.01f); } Assert.Less(Director.Spin(1.5f, 0) * Director.Spin(1.5f, 1), 0, "二人は、たがいに逆へ回る"); }

        [Test] public void しぶきは_上がって落ちて_水の面で消える()
        {
            var o = new GameObject("Fx test"); o.SetActive(false); var was = Fx.I; var fx = o.AddComponent<Fx>(); fx.shader = AssetDatabase.LoadAssetAtPath<Shader>("Assets/Ryugu/Shaders/Fx.shader"); o.SetActive(true); try
            {
                fx.Splash(new Vector3(0, Shore.Y, 0), 1.2f); int n = fx.Count; Assert.Greater(n, 50, "しぶきの数"); for (int i = 0; i < 10; i++) fx.Tick(1 / 60f); Assert.Greater(fx.Count, n * 0.7f, "すぐには消えない"); for (int i = 0; i < 100; i++) fx.Tick(1 / 60f); Assert.AreEqual(0, fx.Count, "水の中へ、落ちつづけている");
            }
            finally { Object.DestroyImmediate(o); }
        }
    }
}
