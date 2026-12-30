using NUnit.Framework;

namespace Ryugu.Tests
{
    /// <summary>ひとかき：体がのびきった瞬間にかくと、よく進んで息も減らない。早すぎると、進まない</summary>
    public sealed class StrokeTests
    {
        static Stroke After(bool aoi, float wait) { var s = new Stroke(aoi); s.Do(); s.Tick(wait); return s; }

        [Test] public void First_stroke_is_an_ordinary_one() { var r = new Stroke(false).Do(); Assert.AreEqual(Timing.Normal, r.timing); Assert.Greater(r.push, 0); Assert.Greater(r.cost, 0); }
        [Test] public void Stroke_at_full_stretch_is_perfect_and_free() { var s = After(false, new Stroke(false).beat); var r = s.Do(); Assert.AreEqual(Timing.Perfect, r.timing); Assert.AreEqual(0f, r.cost); }
        [Test] public void Perfect_stroke_goes_farther_than_an_ordinary_one() { float normal = new Stroke(false).Do().push; Assert.Greater(After(false, new Stroke(false).beat).Do().push, normal * 1.2f); }
        [Test] public void Stroke_right_after_another_is_weak_and_costs_more() { var first = new Stroke(false).Do(); var r = After(false, 0.2f).Do(); Assert.AreEqual(Timing.Early, r.timing); Assert.Less(r.push, first.push * 0.6f); Assert.Greater(r.cost, first.cost); }
        [Test] public void Mashing_the_button_is_slower_than_waiting() { float mash = 0, wait = 0; var a = new Stroke(false); var b = new Stroke(false); for (int i = 0; i < 600; i++) { a.Tick(0.01f); b.Tick(0.01f); if (i % 15 == 0) mash += a.Do().push; if (b.Since >= b.beat) wait += b.Do().push; } Assert.Less(mash, wait); }
        [Test] public void Aoi_glides_longer_between_strokes() { Assert.Greater(new Stroke(true).beat, new Stroke(false).beat + 0.2f); }
        [Test] public void Ring_closes_exactly_when_the_body_is_stretched() { var s = After(true, 0); Assert.AreEqual(1f, s.Ring, 1e-4f); s.Tick(s.beat * 0.5f); Assert.AreEqual(0.5f, s.Ring, 1e-3f); s.Tick(s.beat * 0.5f); Assert.AreEqual(0f, s.Ring, 1e-3f); }
        [Test] public void Perfect_strokes_in_a_row_build_flow_up_to_five() { var s = new Stroke(false); s.Do(); for (int i = 0; i < 9; i++) { s.Tick(s.beat); s.Do(); } Assert.AreEqual(5, s.Flow); }
        [Test] public void Flow_makes_a_perfect_stroke_stronger() { var s = new Stroke(false); s.Do(); s.Tick(s.beat); float one = s.Do().push; for (int i = 0; i < 4; i++) { s.Tick(s.beat); s.Do(); } s.Tick(s.beat); Assert.Greater(s.Do().push, one); }
        [Test] public void Being_late_costs_only_one_step_of_flow() { var s = new Stroke(false); s.Do(); for (int i = 0; i < 3; i++) { s.Tick(s.beat); s.Do(); } s.Tick(s.beat + 0.5f); Assert.AreEqual(Timing.Normal, s.Do().timing); Assert.AreEqual(2, s.Flow); }
        [Test] public void Being_early_breaks_the_flow() { var s = new Stroke(false); s.Do(); for (int i = 0; i < 3; i++) { s.Tick(s.beat); s.Do(); } s.Tick(0.1f); s.Do(); Assert.AreEqual(0, s.Flow); }
        [Test] public void Resting_for_a_while_lets_the_flow_go() { var s = new Stroke(false); s.Do(); for (int i = 0; i < 3; i++) { s.Tick(s.beat); s.Do(); } s.Tick(6); Assert.AreEqual(0, s.Flow); }
    }
}
