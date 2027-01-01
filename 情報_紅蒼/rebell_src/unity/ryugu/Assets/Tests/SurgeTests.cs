using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>大潮の始まりのカメラ。前からとらえて、うしろへ回りこむあいだ、流される人が、ずっと絵の中にいる</summary>
    public sealed class SurgeTests
    {
        const float END = 2.6f;    // この時刻に、うしろから追うカメラへわたす
        static readonly Vector3 b = new Vector3(4, -50, 380), f = new Vector3(0.28f, -0.10f, 0.95f).normalized;
        /// <summary>画面の中の場所（横 −1〜1, たて −1〜1）。カメラのうしろなら、z が負</summary>
        static Vector3 On(View v, Vector3 p, float wide) { var q = Quaternion.Inverse(Quaternion.LookRotation(v.at - v.eye)) * (p - v.eye); float k = q.z * Mathf.Tan(v.fov * 0.5f * Mathf.Deg2Rad); return new Vector3(q.x / k / wide, q.y / k, q.z); }

        [Test] public void 流される人が_ずっと画面の中にいる([Values(16f / 9, 4f / 3)] float wide)
        {
            for (float t = 0; t <= END; t += 0.05f) { var p = On(Director.Surge(b, f, t), b, wide); Assert.Greater(p.z, 1.5f, t.ToString("0.00") + " 秒：カメラの前にいない"); Assert.Less(Mathf.Abs(p.x), 0.70f, t.ToString("0.00") + " 秒 " + p); Assert.Less(Mathf.Abs(p.y), 0.70f, t.ToString("0.00") + " 秒 " + p); }
        }
        [Test] public void 急にふり回さず_さいごは進む向きを見る()
        {
            Vector3 was = Vector3.zero; for (float t = 0; t <= END + 0.01f; t += 0.1f) { var v = Director.Surge(b, f, t); var d = (v.at - v.eye).normalized; if (t > 0) Assert.Less(Vector3.Angle(was, d), 11, t.ToString("0.0") + " 秒"); was = d; }
            Assert.Less(Vector3.Dot((Director.Surge(b, f, 0).at - Director.Surge(b, f, 0).eye).normalized, f), -0.6f, "始まりは、前から顔をとらえる"); Assert.Less((Director.Surge(b, f, 0).eye - b).magnitude, 3.6f, "顔が見える近さ"); Assert.Greater(Vector3.Dot(was, f), 0.88f, "おわりは、うしろから");
        }
    }
}
