using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>生き物どうしの間。助けた生き物が、重なって泳がないようにする</summary>
    public class CrowdTests
    {
        static void Near(Vector3 want, Vector3 got) { Assert.That((want - got).magnitude, Is.LessThan(1e-4f), "want " + want.x + "," + want.y + "," + want.z + " got " + got.x + "," + got.y + "," + got.z); }

        [Test] public void 近すぎたら_足りない分だけ_はなれる向き() { Near(new Vector3(-1.6f, 0, 0), Crowd.Push(Vector3.zero, new Vector3(1, 0, 0), 2.6f)); }
        [Test] public void はなれていれば_なにもしない() { Near(Vector3.zero, Crowd.Push(Vector3.zero, new Vector3(3, 0, 0), 2.6f)); }
        [Test] public void ぴったり同じ所なら_上へ() { Near(new Vector3(0, 2.6f, 0), Crowd.Push(Vector3.one, Vector3.one, 2.6f)); }

        // 沈んだ機亀のまわりでは、道が甲羅の中を通っているので、道をたどらずに、上でゆっくり回って待つ
        [Test] public void 待つ所は_まん中から決まった遠さ() { for (int id = 0; id < 8; id++) for (float t = 0; t < 60; t += 3.7f) { var o = Crowd.Nest(new Vector3(4, -30, 322), 9, id, t) - new Vector3(4, -30, 322); Assert.AreEqual(9, new Vector2(o.x, o.z).magnitude, 0.01f); Assert.That(o.y, Is.InRange(-0.5f, 7f)); } }
        [Test] public void 待つ所は_一匹ずつちがう() { for (int a = 0; a < 8; a++) for (int b = a + 1; b < 8; b++) Assert.That((Crowd.Nest(Vector3.zero, 9, a, 0) - Crowd.Nest(Vector3.zero, 9, b, 0)).magnitude, Is.GreaterThan(2.0f), a + " and " + b); }
    }
}
