using NUnit.Framework;

namespace Ryugu.Tests
{
    /// <summary>交代：カメのそばでだけできる。二人の息の輪が重なった瞬間なら「息ぴったり」</summary>
    public sealed class PairTests
    {
        const float DT = 1 / 60f, NEAR = 3, FAR = 30;
        static void For(Pair p, float seconds, bool bubble = true) { int n = (int)System.Math.Round(seconds / DT); for (int i = 0; i < n; i++) p.Tick(DT, bubble); }
        /// <summary>重なる瞬間が来るまで進める。来なければ false</summary>
        static bool UntilMatch(Pair p, float limit) { for (float t = 0; t < limit; t += DT) { if (p.Matching) return true; p.Tick(DT, true); } return false; }

        [Test] public void Swimmer_loses_breath_while_the_partner_recovers() { var p = new Pair(); p.Of(1).Spend(0.5f); For(p, 5); Assert.Less(p.Of(0).Level, 0.95f); Assert.Greater(p.Of(1).Level, 0.55f); }
        [Test] public void Partner_away_from_the_turtle_also_loses_breath() { var p = new Pair(); For(p, 5, bubble: false); Assert.That(p.Of(1).Level, Is.InRange(0.85f, 0.95f)); }
        [Test] public void Swap_changes_who_swims() { var p = new Pair(); For(p, 3); Assert.AreEqual(Swapped.Normal, p.Swap(NEAR)); Assert.AreEqual(1, p.Lead); Assert.AreEqual(0, p.Rest); }
        [Test] public void Swap_far_from_the_turtle_does_nothing() { var p = new Pair(); For(p, 3); Assert.AreEqual(Swapped.TooFar, p.Swap(FAR)); Assert.AreEqual(0, p.Lead); }
        [Test] public void Two_full_breaths_at_the_start_do_not_count_as_matching() { var p = new Pair(); Assert.IsFalse(p.Matching); For(p, 1); Assert.IsFalse(p.Matching); }
        [Test] public void Rings_meet_some_seconds_after_an_ordinary_swap() { var p = new Pair(); For(p, 24); p.Swap(NEAR); Assert.IsFalse(p.Matching); float t = 0; while (!p.Matching && t < 60) { p.Tick(DT, true); t += DT; } Assert.That(t, Is.InRange(4f, 16f)); }
        [Test] public void Swap_when_the_rings_meet_gives_both_some_breath_back() { var p = new Pair(); For(p, 24); p.Swap(NEAR); Assert.IsTrue(UntilMatch(p, 60)); float a = p.Of(0).Level, b = p.Of(1).Level; Assert.AreEqual(Swapped.Perfect, p.Swap(NEAR)); Assert.Greater(p.Of(0).Level, a + 0.05f); Assert.Greater(p.Of(1).Level, b + 0.05f); }
        [Test] public void One_meeting_can_be_used_only_once() { var p = new Pair(); For(p, 24); p.Swap(NEAR); UntilMatch(p, 60); p.Swap(NEAR); Assert.IsFalse(p.Matching); Assert.AreEqual(Swapped.Normal, p.Swap(NEAR)); }
        [Test] public void Perfect_swaps_are_counted() { var p = new Pair(); For(p, 24); p.Swap(NEAR); UntilMatch(p, 60); p.Swap(NEAR); Assert.AreEqual(1, p.Perfects); }
        [Test] public void Partner_trapped_inside_cannot_be_swapped_with() { var p = new Pair(); For(p, 3); p.apart = true; Assert.AreEqual(Swapped.TooFar, p.Swap(NEAR)); }
        [Test] public void The_story_can_hand_control_to_the_other_one() { var p = new Pair(); p.Hand(1); Assert.AreEqual(1, p.Lead); }
    }
}
