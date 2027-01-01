using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>箱を「そのまま、おいていく」場面。とじた箱へ手を合わせる二人 → 二人の上をこえて、門の向こうへ一つずつともる灯と、それにそって帰っていくカメたち → 顔を見合わせる二人</summary>
    public sealed class PartTests
    {
        static Level L; static Vector3 c; const float H = 0.05f;
        [OneTimeSetUp] public void Make() { L = new Level(); c = L.gate + new Vector3(0, 1.3f, -12.1f); }
        static Vector3 On(View v, Vector3 p, float wide) { var q = Quaternion.Inverse(Quaternion.LookRotation(v.at - v.eye)) * (p - v.eye); float k = Mathf.Abs(q.z) * Mathf.Tan(v.fov * 0.5f * Mathf.Deg2Rad); return new Vector3(q.x / k / wide, q.y / k, q.z); }
        static Vector3 Head(int who, float t) { return c + Director.PartSpot(t, who) + Vector3.up * 0.58f; }
        static Vector3 Box { get { return c + new Vector3(0, -1.30f, 1.5f); } }

        [Test] public void はじめに_とじた箱と_手を合わせる二人が_いっしょに写る([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            Assert.That(Director.PART_GO, Is.InRange(2.0f, 3.2f)); for (float t = 0; t < Director.PART_GO; t += H)
            {
                var v = Director.Part(t, c, L.gate); Assert.Greater(v.eye.z, Box.z + 0.9f, "門のほうから写す"); var b = On(v, Box + Vector3.up * 0.2f, wide); Assert.Greater(b.z, 1.3f); Assert.Less(Mathf.Abs(b.x), 0.35f); Assert.That(b.y, Is.InRange(-0.90f, -0.30f), t.ToString("0.0") + " 秒：箱 " + b);
                for (int w = 0; w < 2; w++) { var p = On(v, Head(w, t), wide); Assert.Less(Mathf.Abs(p.x), 0.8f); Assert.That(p.y, Is.InRange(0.05f, 0.80f), t.ToString("0.0") + " 秒：顔 " + p); }
            }
        }
        [Test] public void えらぶ画面から_ふり回さずに_つながる() { var a = Director.Choice(Box, 7); var b = Director.Part(0, c, L.gate); Assert.Less(Vector3.Angle(a.at - a.eye, b.at - b.eye), 6); Assert.Less((a.eye - b.eye).magnitude, 0.35f); Assert.AreEqual(a.fov, b.fov, 2); }

        [Test] public void 灯は_切りかわってから_一つずつ_つぎの切りかえまでに_ぜんぶともる()
        {
            Assert.That(Palace.TrailAt(0), Is.InRange(0.4f, 1.0f)); for (int i = 1; i < Palace.TRAIL; i++) Assert.That(Palace.TrailAt(i) - Palace.TrailAt(i - 1), Is.InRange(0.25f, 0.8f)); Assert.Less(Director.PART_GO + Palace.TrailAt(Palace.TRAIL - 1), Director.PART_FACE - 0.5f, "さいごの灯を、見せる");
        }
        [Test] public void ともる時に_灯は_ぜんぶ門の口から見える([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            for (int i = 0; i < Palace.TRAIL; i++) foreach (float t in new[] { Director.PART_GO + Palace.TrailAt(i), Director.PART_FACE - H })
            {
                var v = Director.Part(t, c, L.gate); Vector3 p = Palace.Trail(i, L.gate); var o = On(v, p, wide); Assert.Greater(o.z, 0); Assert.Less(Mathf.Abs(o.x), 0.85f, i + " 番目 " + o); Assert.Less(Mathf.Abs(o.y), 0.85f, i + " 番目 " + o);
                float far = Mathf.Min((p - v.eye).magnitude, 60); var d = (p - v.eye).normalized; for (float s = 0; s < far; s += 0.4f) Assert.Greater(L.world.Dist(v.eye + d * s), 0.05f, i + " 番目の灯が、" + s.ToString("0") + " m の岩にかくれる");
            }
        }
        [Test] public void 遠い灯ほど_低く_小さく見える()
        {
            var v = Director.Part(Director.PART_FACE - H, c, L.gate); float y = 9, r = 9; for (int i = 0; i < Palace.TRAIL; i++) { var q = Palace.Trail(i, L.gate); float yy = On(v, q, 1).y, rr = q.w / ((Vector3)q - v.eye).magnitude; Assert.Less(yy, y - 0.01f, i + " 番目"); Assert.Less(rr, r, i + " 番目"); y = yy; r = rr; }
        }
        [Test] public void 灯は_重ならず_一本の曲がった道に見える()
        {
            var v = Director.Part(Director.PART_FACE - H, c, L.gate); float lo = 9, hi = -9; for (int i = 0; i < Palace.TRAIL; i++) { var o = On(v, Palace.Trail(i, L.gate), 1); lo = Mathf.Min(lo, o.x); hi = Mathf.Max(hi, o.x); if (i == 0) continue; var u = On(v, Palace.Trail(i - 1, L.gate), 1); Assert.That(((Vector2)(o - u)).magnitude, Is.InRange(0.06f, 0.32f), i + " 番目"); } Assert.Greater(hi - lo, 0.45f, "ゆるい S の字に曲がる");
        }
        [Test] public void カメラは_二人の上をこえて_門へ近づく()
        {
            var a = Director.Part(Director.PART_GO, c, L.gate).eye; var b = Director.Part(Director.PART_FACE - H, c, L.gate).eye; Assert.Less(a.z, c.z - 3, "二人のうしろから"); Assert.Greater(b.z, c.z + 1, "二人をこえる"); for (float t = Director.PART_GO; t < Director.PART_FACE; t += H) for (int w = 0; w < 2; w++) Assert.Greater((Director.Part(t, c, L.gate).eye - Head(w, t)).magnitude, 1.15f, t.ToString("0.0") + " 秒：近すぎる");
            for (int w = 0; w < 2; w++) { var p = On(Director.Part(Director.PART_GO + 0.3f, c, L.gate), Head(w, Director.PART_GO), 1.5f); Assert.Less(Mathf.Abs(p.x), 0.7f, "はじめは、二人の背中が写る"); Assert.That(p.y, Is.InRange(-0.9f, 0.1f)); }
        }
        [Test] public void さいごに_二人の顔が_大きく写る([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            Assert.Greater(Director.PART_END - Director.PART_FACE, 2.0f); for (float t = Director.PART_FACE; t < Director.PART_END; t += H) { var v = Director.Part(t, c, L.gate); Assert.Greater(v.eye.z, c.z + 1, "前から"); Assert.GreaterOrEqual(v.eye.y, Head(0, t).y - 0.03f, "目の高さより下から、あおらない"); for (int w = 0; w < 2; w++) { var p = On(v, Head(w, t), wide); Assert.That(p.z, Is.InRange(1.2f, 2.3f)); Assert.Less(Mathf.Abs(p.x), 0.8f); Assert.Less(Mathf.Abs(p.y), 0.6f); } }
        }
        [Test] public void カメラは_岩に入らず_止まらず_急にふり回さない()
        {
            for (float t = H; t <= Director.PART_END; t += H) { var v = Director.Part(t, c, L.gate); Assert.Greater(L.world.Dist(v.eye), 0.5f, t.ToString("0.0") + " 秒：岩"); if (t - H < Director.PART_GO && t >= Director.PART_GO || t - H < Director.PART_FACE && t >= Director.PART_FACE) continue; var u = Director.Part(t - H, c, L.gate); float turn = Vector3.Angle(u.at - u.eye, v.at - v.eye) / H, go = (v.eye - u.eye).magnitude / H; Assert.Less(turn, 25, t.ToString("0.0")); Assert.Less(go, 3.2f, t.ToString("0.0")); Assert.IsTrue(turn > 0.7f || go > 0.07f, t.ToString("0.00") + " 秒：止まっている"); }
        }
        [Test] public void 目は_箱から灯へ_さいごに_顔を見合わせる([Values(0, 1)] int who)
        {
            Assert.Greater(Director.PartLook(0.6f, who).y, 0.12f, "箱を見る"); var e = Director.PartLook(Director.PART_END, who); var face = Quaternion.Euler(0, -e.x * Mathf.Rad2Deg, 0) * Vector3.forward; var to = (Director.PartSpot(Director.PART_END, 1 - who) - Director.PartSpot(Director.PART_END, who)).normalized; Assert.That(Vector3.Dot(face, to), Is.InRange(0.30f, 0.60f), "となりの人のほうを見る（look.x は、正が本人の左）"); for (float t = 0; t < Director.PART_END; t += H) Assert.Less((Director.PartLook(t + H, who) - Director.PartLook(t, who)).magnitude / H, 1.1f, t.ToString("0.00") + " 秒：首が、急に動く");
        }
        [Test] public void カメたちは_灯にそって_岩にさわらず_沖へ帰っていく([Values(0, 1, 2)] int k)
        {
            int seen = 0; Vector3 was = Palace.Home(k, 0, L.gate); for (float s = H; s < 12; s += H) { var p = Palace.Home(k, s, L.gate); Assert.Greater(L.world.Dist(p), 0.9f, s.ToString("0.0") + " 秒：岩 " + p); Assert.Less((p - was).magnitude / H, 9.5f); was = p; float t = Director.PART_GO + s; if (t < Director.PART_FACE - 1) { var v = Director.Part(t, c, L.gate); var o = On(v, p, 1.5f); bool free = o.z > 0 && Mathf.Abs(o.x) < 0.9f && Mathf.Abs(o.y) < 0.9f; var d = p - v.eye; for (float q = 0.1f; q < 0.95f && free; q += 0.03f) free = L.world.Dist(v.eye + d * q) > 0.05f; if (free) seen++; } }
            Assert.Greater(was.z, L.gate.z + 30, "沖へ"); Assert.Greater(seen * H, 2.0f, "見えている時間"); var a = Palace.Home(k, 0.2f, L.gate); var v0 = Director.Part(Director.PART_GO + 0.2f, c, L.gate); bool hid = false; var g = a - v0.eye; for (float q = 0.1f; q < 0.97f; q += 0.02f) hid |= L.world.Dist(v0.eye + g * q) < 0; Assert.IsTrue(hid, "はじめは、岩のかげにいる");
        }
        [Test] public void カメどうしは_ぶつからない() { for (float s = 0; s < 12; s += H) for (int a = 0; a < 3; a++) for (int b = 0; b < a; b++) Assert.Greater((Palace.Home(a, s, L.gate) - Palace.Home(b, s, L.gate)).magnitude, 2.2f, s.ToString("0.0")); }
    }
}
