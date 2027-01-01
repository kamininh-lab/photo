using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>体の進み方。紅は速くてすぐ止まる・向かい潮に強い、蒼は長くすべる</summary>
    public sealed class SwimTests
    {
        const float DT = 1 / 60f; static readonly Vector3 F = new Vector3(0, 0, 1), NONE = Vector3.zero;
        static float Go(Swim s, float seconds, Vector3 wish, Vector3 water = default) { var a = s.pos; for (int i = 0; i < (int)(seconds / DT + 0.5f); i++) s.Step(DT, wish, water); return s.pos.z - a.z; }
        /// <summary>いつも「ちょうど」でかきつづけたときの、平均の速さ</summary>
        static float Rhythm(bool aoi, Vector3 water) { var s = new Swim(aoi); var k = new Stroke(aoi); float z0 = 0; int n = (int)(16 / DT); for (int i = 0; i < n; i++) { if (i == n / 2) z0 = s.pos.z; k.Tick(DT); if (k.Since >= k.beat) s.Push(k.Do().push); s.Step(DT, F, water); } return (s.pos.z - z0) / 8; }

        [Test] public void Holding_forward_reaches_a_gentle_cruise([Values] bool aoi) { var s = new Swim(aoi); Go(s, 4, F); Assert.That(s.vel.z, Is.InRange(1.9f, 2.7f)); }
        [Test] public void Letting_go_drifts_and_then_stops([Values] bool aoi) { var s = new Swim(aoi); Go(s, 4, F); Go(s, 0.3f, NONE); Assert.Greater(s.vel.z, 0.8f); Go(s, 5, NONE); Assert.Less(s.vel.magnitude, 0.1f); }
        [Test] public void Stroke_is_felt_at_once([Values] bool aoi) { var s = new Swim(aoi); Go(s, 4, F); float v = s.vel.z; s.Push(new Stroke(aoi).Do().push); Go(s, 0.15f, F); Assert.Greater(s.vel.z, v + 1.4f); }
        [Test] public void Good_rhythm_is_about_twice_the_cruise([Values] bool aoi) { Assert.That(Rhythm(aoi, NONE), Is.InRange(4.2f, 6.2f)); }
        [Test] public void Aoi_glides_farther_on_one_stroke() { float One(bool aoi) { var s = new Swim(aoi); s.Push(3); return Go(s, 4, NONE); } Assert.Greater(One(true), One(false) * 1.3f); }
        [Test] public void Kurenai_picks_up_speed_faster() { float At(bool aoi) { var s = new Swim(aoi); Go(s, 0.5f, F); return s.vel.z / 2.3f; } Assert.Greater(At(false), At(true) + 0.1f); }
        [Test] public void Tide_carries_someone_who_does_nothing([Values] bool aoi) { var s = new Swim(aoi); Go(s, 4, NONE, F * 3); Assert.That(s.vel.z, Is.InRange(2.7f, 3.05f)); }
        [Test] public void Strong_head_tide_stops_Aoi_but_not_Kurenai() { var w = -F * 5.2f; Assert.Less(Rhythm(true, w), 0.3f); Assert.Greater(Rhythm(false, w), 1.5f); }
        [Test] public void Turning_right_around_takes_about_a_second([Values] bool aoi) { var s = new Swim(aoi); Go(s, 2, F); int n = 0; while (Vector3.Dot(s.dir, -F) < 0.98f && n < 600) { s.Step(DT, -F, NONE); n++; } Assert.That(n * DT, Is.InRange(0.5f, 1.5f)); }
        [Test] public void Speed_never_runs_away() { var s = new Swim(false); float top = 0; for (int i = 0; i < 1200; i++) { if (i % 3 == 0) s.Push(5); s.Step(DT, F, F * 6); top = Mathf.Max(top, s.vel.magnitude); } Assert.Greater(top, 9); Assert.LessOrEqual(top, Swim.TOP + 0.01f); }
        [Test] public void Same_path_at_30_and_at_120_frames() { float Dist(float dt) { var s = new Swim(false); s.Push(3); for (int i = 0; i < (int)(3 / dt + 0.5f); i++) s.Step(dt, F, NONE); return s.pos.z; } Assert.Greater(Dist(1 / 120f), 5); Assert.AreEqual(Dist(1 / 120f), Dist(1 / 30f), 0.35f); }
    }
}
