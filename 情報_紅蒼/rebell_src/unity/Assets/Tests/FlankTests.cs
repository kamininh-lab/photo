using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>となりを泳ぐ人が、どちら側にいるか・泳ぐ人と体が重ならないか</summary>
    public class FlankTests
    {
        // Side(いまの側 +1/-1, となりの人の、横へのずれ（m。+ の側が +）, + の側の広さ, - の側の広さ)
        [Test] public void 広い所では_いまの側のまま() { Assert.AreEqual(1, Flank.Side(1, 1.5f, 9, 9)); Assert.AreEqual(-1, Flank.Side(-1, -1.5f, 9, 9)); }
        [Test] public void ふり返ったら_いまいるほうの側にする() { Assert.AreEqual(-1, Flank.Side(1, -1.5f, 9, 9)); Assert.AreEqual(1, Flank.Side(-1, 1.5f, 9, 9)); }
        [Test] public void 少しのずれでは_かわらない() { Assert.AreEqual(1, Flank.Side(1, -0.2f, 9, 9)); }
        [Test] public void 岩が近ければ_広いほうへ移る() { Assert.AreEqual(-1, Flank.Side(1, 1.5f, 0.8f, 5)); Assert.AreEqual(1, Flank.Side(-1, -1.5f, 5, 0.8f)); }
        [Test] public void ふり返っても_そちらが岩なら_かわらない() { Assert.AreEqual(1, Flank.Side(1, -1.5f, 5, 0.8f)); }
        [Test] public void 両がわがせまければ_かわらない() { Assert.AreEqual(1, Flank.Side(1, 1.5f, 0.8f, 1.0f)); }

        [Test] public void はなれていれば_動かさない() { var p = new Vector3(2, 0, 0); Assert.AreEqual(p, Flank.Apart(Vector3.zero, p, Vector3.right, 1.1f)); }
        [Test] public void 近すぎたら_同じ向きへ_おし出す() { var p = Flank.Apart(new Vector3(1, 2, 3), new Vector3(1, 2, 3.4f), Vector3.right, 1.1f); Assert.That((p - new Vector3(1, 2, 4.1f)).magnitude, Is.LessThan(1e-4f)); }
        [Test] public void ぴったり重なったら_横へ出す() { var p = Flank.Apart(Vector3.up, Vector3.up, Vector3.left, 1.1f); Assert.That((p - new Vector3(-1.1f, 1, 0)).magnitude, Is.LessThan(1e-4f)); }
    }
}
