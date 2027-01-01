using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>カメが、門の奥から、小さな箱を運んでくる所。遊ぶ人は、箱の置かれる所の手前で、むかえる（カメを追いかけて門まで行って、また戻る、をさせない）</summary>
    public sealed class FerryTests
    {
        static Level L; static Vector3 box, from, stand;
        [OneTimeSetUp] public void Make() { L = new Level(); box = L.gate + new Vector3(0, 0, -10.6f); box.y = L.GroundAt(box.x, box.z); from = L.hall + new Vector3(-3.8f, 2.9f, -2.6f); stand = Palace.Await(box); }
        static Vector3 At(float t) { return Palace.Ferry(t, from, L.gate, box); }

        [Test] public void カメは_飛びたつ所から_門の奥をまわって_箱を置く所まで_とぎれず動く()
        {
            Assert.Less((At(0) - from).magnitude, 0.01f); Assert.Greater(At(Palace.LOAD).z, L.gate.z + 6, "門の奥まで行く"); Assert.Less((At(Palace.FERRY) - box - new Vector3(0, 1.05f, 0.9f)).magnitude, 0.01f); for (float t = 0.05f; t <= Palace.FERRY; t += 0.05f) Assert.Less((At(t) - At(t - 0.05f)).magnitude / 0.05f, 14, t.ToString("0.0") + " 秒");
        }
        [Test] public void むかえる所は_箱のすぐ手前で_岩から離れている() { Assert.Less((stand - box).magnitude, 4.2f, "着いたら、そのまま話が始まる"); Assert.Less(stand.z, box.z - 2, "門のほうを向いて待つ"); Assert.Greater(L.world.Dist(stand), 1.4f); Assert.Greater(Mathf.Abs(stand.x - box.x), 0.8f, "まん前だと、背中で箱がかくれる"); }
        [Test] public void 箱をのせたカメは_むかえる人に_ぶつからない() { for (float t = Palace.LOAD; t <= Palace.FERRY; t += 0.05f) Assert.Greater((At(t) - stand).magnitude, 3.0f, t.ToString("0.0") + " 秒"); }
        [Test] public void 箱をのせたカメが_近づいてくるのが_ずっと見える() { for (float t = Palace.LOAD + 0.8f; t <= Palace.FERRY; t += 0.1f) Assert.Greater(L.world.Sweep(stand, At(t), 0.1f), 0.99f, t.ToString("0.0") + " 秒"); }
        [Test] public void おわりは_よこを向いて通り_背中の箱が見える() { for (float t = Palace.FERRY - 0.9f; t < Palace.FERRY; t += 0.1f) { var v = (At(t) - At(t - 0.05f)).normalized; Assert.Greater(v.x, 0.75f, t.ToString("0.0") + " 秒 " + v); } }
        [Test] public void 箱の灯は_暗い奥でともり_置くと_しずまる()
        {
            Assert.AreEqual(0, Palace.Beacon(Palace.LOAD), 0.01f); for (float t = Palace.LOAD + 1.3f; t <= Palace.FERRY; t += 0.1f) Assert.Greater(Palace.Beacon(t), 0.95f, t.ToString("0.0")); Assert.AreEqual(0, Palace.Beacon(Palace.FERRY + 0.95f), 0.01f); for (float t = 0; t < 12; t += 0.05f) Assert.Less(Mathf.Abs(Palace.Beacon(t + 0.05f) - Palace.Beacon(t)), 0.1f);
        }
        [Test] public void 自動の遊び手の目には_カメが_人の背中にかくれず写る()
        {
            for (float t = Palace.LOAD + 1.2f; t <= Palace.FERRY; t += 0.1f) { Bot.Watch(At(t), null, stand, out var e); var eye = stand - e * 4 + Vector3.up * 0.9f; float gap = Vector3.Angle(stand + Vector3.up * 0.3f - eye, At(t) + Vector3.up * 0.4f - eye); Assert.Greater(gap, 9.5f, t.ToString("0.0") + " 秒"); Assert.Less(gap, 30, t.ToString("0.0") + " 秒：画面から外れる"); }
        }
        [Test] public void 自動の遊び手は_着いたら止まって_カメを目で追う()
        {
            Assert.IsFalse(Bot.Watch(null, stand, stand, out _), "見る物が無ければ、ふつうに泳ぐ"); Assert.IsFalse(Bot.Watch(At(6), box, stand, out _), "行き先があるうちは、泳ぐ"); Assert.IsTrue(Bot.Watch(At(6), null, stand, out _));
        }
    }
}
