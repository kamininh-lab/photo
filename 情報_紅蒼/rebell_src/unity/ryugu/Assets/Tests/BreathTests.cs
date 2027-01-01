using NUnit.Framework;

namespace Ryugu.Tests
{
    /// <summary>息：泳ぐと減り、休むともどる。なくなったら、それより下へは行かない</summary>
    public sealed class BreathTests
    {
        const float DT = 1 / 60f;
        static void For(float seconds, System.Action<float> step) { int n = (int)System.Math.Round(seconds / DT); for (int i = 0; i < n; i++) step(DT); }

        [Test] public void Kurenai_can_swim_about_40_seconds_on_one_breath() { var b = Breath.Of(aoi: false); For(39, b.Swim); Assert.IsFalse(b.Empty); For(2, b.Swim); Assert.IsTrue(b.Empty); }
        [Test] public void Aoi_can_swim_about_60_seconds_on_one_breath() { var b = Breath.Of(aoi: true); For(59, b.Swim); Assert.IsFalse(b.Empty); For(2, b.Swim); Assert.IsTrue(b.Empty); }
        [Test] public void Level_never_goes_below_zero() { var b = Breath.Of(false); Assert.AreEqual(1f, b.Level); For(100, b.Swim); b.Spend(0.5f); Assert.AreEqual(0f, b.Level); }
        [Test] public void Resting_refills_and_stops_at_full() { var b = Breath.Of(false); b.Spend(0.5f); b.Rest(1); Assert.Greater(b.Level, 0.5f); For(120, b.Rest); Assert.AreEqual(1f, b.Level); }
        [Test] public void An_empty_breath_can_be_refilled() { var b = Breath.Of(true); b.Spend(1); Assert.IsTrue(b.Empty); b.Fill(0.3f); Assert.AreEqual(0.3f, b.Level, 1e-5f); Assert.IsFalse(b.Empty); }
        [Test] public void Easier_drain_makes_one_breath_last_longer() { var a = Breath.Of(false); var b = Breath.Of(false); b.ease = 0.7f; For(30, a.Swim); For(30, b.Swim); Assert.Greater(b.Level, a.Level + 0.15f); }
    }
}
