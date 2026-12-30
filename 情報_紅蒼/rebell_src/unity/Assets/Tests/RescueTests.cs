using NUnit.Framework;

namespace Ryugu.Tests
{
    /// <summary>助けてもらった回数：同じ所で 3 回になったら、息のへりを、そっとゆるめる</summary>
    public sealed class RescueTests
    {
        [Test] public void First_two_rescues_change_nothing() { var r = new Rescue(); r.Saved(2); r.Saved(2); Assert.AreEqual(1f, r.Ease); }
        [Test] public void Third_rescue_at_the_same_place_eases_the_breath() { var r = new Rescue(); r.Saved(2); r.Saved(2); r.Saved(2); Assert.That(r.Ease, Is.InRange(0.5f, 0.85f)); }
        [Test] public void More_rescues_ease_it_further_but_never_to_nothing() { var r = new Rescue(); for (int i = 0; i < 3; i++) r.Saved(2); float three = r.Ease; for (int i = 0; i < 20; i++) r.Saved(2); Assert.Less(r.Ease, three); Assert.GreaterOrEqual(r.Ease, 0.4f); }
        [Test] public void Rescues_at_different_places_do_not_add_up() { var r = new Rescue(); r.Saved(1); r.Saved(2); r.Saved(3); Assert.AreEqual(1f, r.Ease); }
        [Test] public void Reaching_a_new_place_returns_to_the_ordinary_breath() { var r = new Rescue(); for (int i = 0; i < 4; i++) r.Saved(2); r.Reached(3); Assert.AreEqual(1f, r.Ease); }
        [Test] public void Total_counts_every_rescue() { var r = new Rescue(); r.Saved(1); r.Saved(2); r.Saved(2); Assert.AreEqual(3, r.Total); }
    }
}
