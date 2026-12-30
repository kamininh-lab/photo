using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>箱をあけて、むかしの竜宮の幻が立ちのぼる場面のカメラ。全景 → 見あげる二人の顔 → 二人のうしろから見あげる幻（消えていく）</summary>
    public sealed class DreamTests
    {
        const float LAST = 13.4f; static Level L; static Vector3 c;
        [OneTimeSetUp] public void Make() { L = new Level(); c = L.gate + new Vector3(0, 1.3f, -12.1f); }
        static Vector3 On(View v, Vector3 p, float wide) { var q = Quaternion.Inverse(Quaternion.LookRotation(v.at - v.eye)) * (p - v.eye); float k = Mathf.Abs(q.z) * Mathf.Tan(v.fov * 0.5f * Mathf.Deg2Rad); return new Vector3(q.x / k / wide, q.y / k, q.z); }
        static Vector3 Head(int who, float t = 9) { return c + Director.DreamSpot(t, who) + Vector3.up * 0.58f; }
        static Vector3 Box { get { return c + new Vector3(0, -1.30f, 1.5f); } }

        [Test] public void はじめに_ひらく箱と_二人の顔が_いっしょに写る([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            Assert.Greater(Director.DREAM_BOX, 0.9f, "ふたがあききるまで見せる"); Assert.Less(Director.DREAM_BOX, 1.6f, "幻の立ちのぼりはじめに、間に合う");
            for (float t = -0.9f; t < Director.DREAM_BOX; t += 0.05f)
            {
                var v = Director.Dream(t, c, L.gate); Assert.Greater(v.eye.z, Box.z + 0.9f, "門のほうから写す"); if (t < 0.5f) { var b = On(v, Box + Vector3.up * 0.2f, wide); Assert.Greater(b.z, 1.3f); Assert.Less(Mathf.Abs(b.x), 0.35f); Assert.That(b.y, Is.InRange(-0.88f, -0.30f), t.ToString("0.0") + " 秒：箱 " + b); }
                for (int w = 0; w < 2; w++) { var p = On(v, Head(w, t), wide); Assert.Less(Mathf.Abs(p.x), 0.8f); Assert.That(p.y, Is.InRange(0.05f, 0.74f), t.ToString("0.0") + " 秒：顔 " + p); }
            }
            var e = Director.Dream(0.4f, c, L.gate); Assert.Greater((On(e, Box + new Vector3(-0.235f, 0.2f, 0), wide).x - On(e, Box + new Vector3(0.235f, 0.2f, 0), wide).x) * wide, 0.45f, "ふたがあいた時、箱が小さい");
            for (int w = 0; w < 2; w++) Assert.Less(On(Director.Dream(Director.DREAM_BOX - 0.01f, c, L.gate), Head(w, Director.DREAM_BOX - 0.01f), wide).z, 2.3f, "おわりは、光をあびる顔が、大きく写る");
        }
        [Test] public void 二人は_箱へ身をのりだす_近づきすぎない([Values(0, 1)] int who)
        {
            var far = Director.DreamSpot(-0.9f, who); Assert.AreEqual(0.625f, Mathf.Abs(far.x), 0.01f, "会話のときの場所から"); Assert.AreEqual(0, far.z, 0.01f); var near = Director.DreamSpot(0, who); Assert.Greater(near.z, 0.35f, "箱のほうへ"); Assert.Less(near.y, -0.2f); Assert.Greater((c + near - Box).magnitude, 1.2f, "体が、箱にふれる"); for (float t = -0.9f; t < Director.DREAM_BOX - 0.05f; t += 0.05f) Assert.Less((Director.DreamSpot(t + 0.05f, who) - Director.DreamSpot(t, who)).magnitude / 0.05f, 1.6f);
        }
        [Test] public void えらぶ画面から_ふり回さずに_つながる()
        {
            var a = Director.Choice(Box, 7); var b = Director.Dream(-0.9f, c, L.gate); Assert.Less(Vector3.Angle(a.at - a.eye, b.at - b.eye), 6); Assert.Less((a.eye - b.eye).magnitude, 0.35f); Assert.AreEqual(a.fov, b.fov, 2);
        }
        [Test] public void 箱を見てから_光を追って見あげる_のけぞりすぎない([Values(0, 1)] int who)
        {
            Assert.Greater(Director.DreamLook(-0.1f, who).y, 0.15f, "あける前は、箱を見ている"); Assert.Less(Director.DreamLook(3, who).y, -0.3f, "幻を見あげる"); for (float t = Director.DREAM_FACE; t < Director.DREAM_BACK; t += 0.1f) { Assert.That(-Director.DreamLook(t, who).y, Is.InRange(0.17f, 0.31f), t.ToString("0.0") + " 秒：顔が大きく写る間は、10〜18 度"); Assert.GreaterOrEqual(Director.Dream(t, c, L.gate).eye.y, Head(who).y - 0.03f, "目の高さより下から、あおらない"); }
            for (float t = -0.9f; t < LAST; t += 0.05f) Assert.Less((Director.DreamLook(t + 0.05f, who) - Director.DreamLook(t, who)).magnitude / 0.05f, 1.1f, t.ToString("0.00") + " 秒：首が、急に動く");
        }

        [Test] public void 立ちのぼったら_いちばん上の屋根まで_画面に入る([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            for (float t = 4.2f; t < Director.DREAM_FACE; t += 0.1f) { var v = Director.Dream(t, c, L.gate); var top = On(v, L.gate + new Vector3(0, 28.8f, 0), wide); Assert.Greater(top.z, 0); Assert.Less(top.y, 0.96f, t.ToString("0.0") + " 秒：屋根が切れる"); Assert.Greater(top.y, 0.45f, "遠すぎる"); }
        }
        [Test] public void つぎに_見あげる二人の顔が_大きく写る([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            Assert.Greater(Director.DREAM_BACK - Director.DREAM_FACE, 2.0f); for (float t = Director.DREAM_FACE; t < Director.DREAM_BACK; t += 0.1f) { var v = Director.Dream(t, c, L.gate); Assert.Greater(v.eye.z, c.z + 1, "前から写す"); for (int w = 0; w < 2; w++) { var p = On(v, Head(w), wide); Assert.Greater(p.z, 1.2f); Assert.Less(p.z, 2.3f, "遠い"); Assert.Less(Mathf.Abs(p.x), 0.8f); Assert.Less(Mathf.Abs(p.y), 0.6f); } }
        }
        [Test] public void さいごは_二人の背中ごしに_見あげる([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            for (float t = Director.DREAM_BACK; t < LAST; t += 0.1f) { var v = Director.Dream(t, c, L.gate); Assert.Less(v.eye.z, c.z - 1.5f, "うしろから"); for (int w = 0; w < 2; w++) { var p = On(v, Head(w), wide); Assert.Greater(p.z, 1.5f); Assert.Less(p.z, 6); Assert.Less(Mathf.Abs(p.x), 0.7f); Assert.Less(p.y, 0.05f, "手前の下がわ"); Assert.Greater(p.y, -0.85f, t.ToString("0.0") + " 秒：頭が切れる " + p); } var roof = On(v, L.gate + new Vector3(0, 12.8f, -6.2f), wide); Assert.Greater(roof.z, 0); Assert.Less(roof.y, 0.95f, "軒が見えない"); Assert.Greater((v.at - v.eye).normalized.y, 0.35f, "見あげる"); }
        }
        [Test] public void 近くで見あげるときは_線の赤と金が_白くとばない明るさ()
        {
            for (float t = 5; t < Director.DREAM_FACE; t += 0.1f) Assert.Greater(Palace.Veil(t), 1.0f, "全景は、明るく"); for (float t = Director.DREAM_BACK; t < Director.DREAM_BACK + 0.8f; t += 0.1f) Assert.That(Palace.Veil(t), Is.InRange(0.6f, 0.9f), t.ToString("0.0")); Assert.AreEqual(0, Palace.Veil(11.9f), 0.01f); for (float t = 0; t < 12; t += 0.05f) if (t < Director.DREAM_FACE - 0.1f || t > Director.DREAM_BACK) Assert.Less(Mathf.Abs(Palace.Veil(t + 0.05f) - Palace.Veil(t)), 0.05f, "写っているあいだに、ぱっと変わらない");
        }
        [Test] public void カメラは_岩に入らず_止まらず_急にふり回さない()
        {
            const float H = 0.05f; for (float t = -0.9f + H; t <= LAST; t += H) { var v = Director.Dream(t, c, L.gate); Assert.Greater(L.world.Dist(v.eye), 0.5f, t.ToString("0.0") + " 秒：岩"); if (t - H < Director.DREAM_BOX && t >= Director.DREAM_BOX || t - H < Director.DREAM_FACE && t >= Director.DREAM_FACE || t - H < Director.DREAM_BACK && t >= Director.DREAM_BACK) continue; var u = Director.Dream(t - H, c, L.gate); float turn = Vector3.Angle(u.at - u.eye, v.at - v.eye) / H, go = (v.eye - u.eye).magnitude / H; Assert.Less(turn, 25, t.ToString("0.0")); Assert.IsTrue(turn > 0.7f || go > 0.07f, t.ToString("0.00") + " 秒：止まっている"); }
        }
    }
}
