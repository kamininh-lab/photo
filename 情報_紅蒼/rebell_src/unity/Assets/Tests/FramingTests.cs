using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>泳いでいる人が、いつも画面の中に入っているようにする決まり</summary>
    public class FramingTests
    {
        static float Angle(Vector3 a, Vector3 b) { return Mathf.Acos(Mathf.Clamp(Vector3.Dot(a.normalized, b.normalized), -1, 1)) * Mathf.Rad2Deg; }
        [Test] public void 画面の中にいれば_向きを変えない() { var look = new Vector3(0, 0.1f, 1).normalized; Assert.AreEqual(look, Framing.Keep(look, Vector3.forward, 17)); }
        [Test] public void 外れそうなら_ちょうど端の角度まで向ける() { var to = new Vector3(0, -0.7f, 1).normalized; var q = Framing.Keep(Vector3.forward, to, 17); Assert.AreEqual(17, Angle(q, to), 0.05f); Assert.AreEqual(1, q.magnitude, 1e-4f); }
        [Test] public void もとの向きと_人のあいだを向く() { var to = new Vector3(0, -0.7f, 1).normalized; var q = Framing.Keep(Vector3.forward, to, 17); Assert.AreEqual(Angle(Vector3.forward, to), Angle(q, to) + Angle(q, Vector3.forward), 0.1f); }
        [Test] public void 真うしろを向いていても_こわれない() { var q = Framing.Keep(Vector3.back, Vector3.forward, 17); Assert.IsFalse(float.IsNaN(q.x + q.y + q.z)); Assert.That(Angle(q, Vector3.forward), Is.LessThan(17.1f)); }
    }
}
