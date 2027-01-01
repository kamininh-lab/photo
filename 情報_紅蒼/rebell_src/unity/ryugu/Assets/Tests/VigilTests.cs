using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>竜宮で、ひろった願いが灯になる場面。灯が左右につり合ってともり、カメラが、二人の顔・灯の列・広間を、とぎれず追いかける</summary>
    public sealed class VigilTests
    {
        static readonly Vector3 c = new Vector3(0, -70, 1080);    // 二人のまん中
        static Level L; static Vector3[] place;
        [OneTimeSetUp] public void Make() { L = new Level(); place = Palace.Places(L); }
        /// <summary>画面の中の場所（横 −1〜1, たて −1〜1）。カメラのうしろなら、z が負</summary>
        static Vector3 On(View v, Vector3 p, float wide) { var q = Quaternion.Inverse(Quaternion.LookRotation(v.at - v.eye)) * (p - v.eye); float k = Mathf.Abs(q.z) * Mathf.Tan(v.fov * 0.5f * Mathf.Deg2Rad); return new Vector3(q.x / k / wide, q.y / k, q.z); }
        static Vector3 Head(int who) { return c + new Vector3(who == 0 ? -0.6f : 0.6f, 0.58f, 0); }

        // ---------- 灯の場所 ----------
        [Test] public void 灯は_いくつでも_左右につり合う([NUnit.Framework.Range(1, 24)] int n)
        {
            var k = Enumerable.Range(0, n).Select(i => Palace.Seat(i, n)).ToArray(); Assert.AreEqual(n, k.Distinct().Count(), "同じ所に二つ"); int left = k.Count(i => place[i].x < 0), right = n - left; Assert.LessOrEqual(Mathf.Abs(left - right), 1, "左 " + left + " 右 " + right); for (int i = 1; i < n; i++) Assert.Greater(k[i], k[i - 1], "うしろの壁から、門の屋根へ、順にともる");
        }
        [Test] public void 灯が少なくても_門のそばに一つはともる([NUnit.Framework.Range(1, 24)] int n) { Assert.IsTrue(Enumerable.Range(0, n).Any(i => (place[Palace.Seat(i, n)] - L.gate).magnitude < 13), n + " 個"); }

        // 貝に書いてある字が読めるあいだ（二人のあいだをのぼる間）は出さず、遠くへ飛んでいく間と、ともったすぐあとだけ
        [Test] public void 願いのことばは_飛びたってから出て_ともったあとに消える([Values(1.0f, 1.7f)] float rise)
        {
            Assert.AreEqual(0, Palace.Voice(rise * 0.5f, rise)); Assert.AreEqual(0, Palace.Voice(rise, rise)); Assert.Greater(Palace.Voice(rise + 0.8f, rise), 0.95f); Assert.Greater(Palace.Voice(rise + 2.4f, rise), 0.95f, "ともってすぐは、読める"); Assert.AreEqual(0, Palace.Voice(rise + 4.2f, rise)); for (float t = 0.02f; t < 6; t += 0.02f) Assert.Less(Mathf.Abs(Palace.Voice(t, rise) - Palace.Voice(t - 0.02f, rise)), 0.08f, "ぱっと変わらない");
        }
        [Test] public void ふり返った二人は_たがいのほうへ体を開いて_カメラを向く() { for (int w = 0; w < 2; w++) { var f = Director.VigilFace(w).normalized; Assert.Less(f.z, -0.8f, "顔が見えない"); Assert.Greater(f.x * (w == 0 ? 1 : -1), 0.15f, "外を向いている"); } }

        // ---------- カメラ ----------
        [Test] public void はじめは_二人の顔が大きく写る([Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            for (float t = 0; t < Director.VIGIL_FACE; t += 0.1f) for (int w = 0; w < 2; w++) { var v = Director.Vigil(t, 12, c, L.gate); var p = On(v, Head(w), wide); Assert.Greater(p.z, 1, t + " 秒"); Assert.Less(p.z, 3.4f, t.ToString("0.0") + " 秒：遠い"); Assert.Less(Mathf.Abs(p.x), 0.80f, t.ToString("0.0") + " 秒"); Assert.Less(Mathf.Abs(p.y), 0.75f, t.ToString("0.0") + " 秒"); Assert.Greater(v.eye.z, c.z + 1, "前から写す"); }
        }
        [Test] public void 右の壁の灯は_ともる瞬間に_画面の中にある([Values(4, 8, 12, 16, 20, 24)] int n, [Values(16f / 9, 4f / 3)] float wide)
        {
            for (int i = 0; i < n; i++) { var p = place[Palace.Seat(i, n)]; if (p.x < 0 || Palace.Seat(i, n) >= Palace.WALLS) continue; float t = Palace.Arrive(i, n); if (t < Director.VIGIL_FACE + 0.1f) t = Director.VIGIL_FACE + 0.1f; var s = On(Director.Vigil(t, n, c, L.gate), p, wide); Assert.Greater(s.z, 0, i + " 番"); Assert.Less(Mathf.Abs(s.x), 0.95f, i + " 番 " + t.ToString("0.0") + " 秒"); Assert.Less(Mathf.Abs(s.y), 0.95f, i + " 番 " + t.ToString("0.0") + " 秒"); }
        }
        [Test] public void 段と屋根の灯は_ともる瞬間に_画面の中にある([Values(1, 4, 8, 12, 16, 20, 24)] int n, [Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            for (int i = 0; i < n; i++) { if (Palace.Seat(i, n) < Palace.WALLS) continue; var p = place[Palace.Seat(i, n)]; float t = Palace.Arrive(i, n); var s = On(Director.Vigil(t, n, c, L.gate), p, wide); Assert.Greater(s.z, 0, i + " 番"); Assert.Less(Mathf.Abs(s.x), 0.95f, i + " 番 " + t.ToString("0.0") + " 秒 " + s); Assert.Less(Mathf.Abs(s.y), 0.95f, i + " 番 " + t.ToString("0.0") + " 秒 " + s); }
        }
        [Test] public void おわりは_ふり返った二人と_灯のともった門が_いっしょに写る([Values(1, 12, 24)] int n, [Values(16f / 9, 844f / 390, 4f / 3)] float wide)
        {
            float a = Director.VigilTurn(n), b = Director.VigilEnd(n); Assert.Greater(b - a, 2.4f); for (float t = a; t <= b; t += 0.1f) { var v = Director.Vigil(t, n, c, L.gate); for (int w = 0; w < 2; w++) { var p = On(v, Head(w), wide); Assert.Greater(p.z, 1.5f); Assert.Less(p.z, 5.2f, "遠い"); Assert.Less(Mathf.Abs(p.x), 0.8f); Assert.Less(Mathf.Abs(p.y), 0.8f, (t - a).ToString("0.0") + " 秒 " + p); } var g = On(v, L.gate + Vector3.up * 13, wide); Assert.Greater(g.z, 0); Assert.Less(Mathf.Abs(g.x), 0.6f); Assert.Less(g.y, 0.97f, "屋根が切れる"); }
        }
        [Test] public void カメラは_岩に入らず_止まらず_急にふり回さない([Values(1, 5, 12, 24)] int n)
        {
            float cut1 = Director.VIGIL_FACE, cut2 = Director.VigilTurn(n), end = Director.VigilEnd(n); const float H = 0.05f; for (float t = H; t <= end; t += H)
            {
                var v = Director.Vigil(t, n, c, L.gate); Assert.Greater(L.world.Dist(v.eye), 0.8f, t.ToString("0.0") + " 秒：岩"); if (t - H < cut1 && t >= cut1 || t - H < cut2 && t >= cut2) continue; var u = Director.Vigil(t - H, n, c, L.gate); float turn = Vector3.Angle(u.at - u.eye, v.at - v.eye) / H, go = (v.eye - u.eye).magnitude / H; Assert.Less(turn, 42, t.ToString("0.0") + " 秒：速すぎる"); Assert.Less(go, 4, t.ToString("0.0") + " 秒"); Assert.IsTrue(turn > 0.7f || go > 0.07f, t.ToString("0.00") + " 秒：止まっている turn " + turn + " go " + go);
            }
            Assert.Less(end, 16.5f, "長すぎる"); Assert.Greater(cut2, Palace.Arrive(n - 1, n), "さいごの灯がともってから、ふり返る");
        }
    }
}
