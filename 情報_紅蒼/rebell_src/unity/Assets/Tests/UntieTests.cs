using NUnit.Framework;

namespace Ryugu.Tests
{
    /// <summary>からまった網を、静かにほどく：そばで、押しつづけているあいだだけ進む</summary>
    public sealed class UntieTests
    {
        static void Run(Untie u, float seconds, bool near, bool hold) { for (float t = 0; t < seconds; t += 0.02f) u.Tick(0.02f, near, hold); }
        [Test] public void Holding_beside_the_net_unties_it() { var u = new Untie(); Run(u, 2.2f, true, true); Assert.IsTrue(u.Done); }
        [Test] public void It_takes_a_little_while() { var u = new Untie(); Run(u, 0.6f, true, true); Assert.IsFalse(u.Done); Assert.That(u.Part, Is.InRange(0.2f, 0.7f)); }
        [Test] public void Too_far_away_does_nothing() { var u = new Untie(); Run(u, 3, false, true); Assert.AreEqual(0, u.Part, 1e-4f); }
        [Test] public void Letting_go_loosens_your_grip_slowly_but_not_at_once() { var u = new Untie(); Run(u, 1, true, true); float a = u.Part; Run(u, 0.3f, true, false); Assert.Less(u.Part, a); Assert.Greater(u.Part, a * 0.5f); }
        [Test] public void Once_untied_it_stays_untied() { var u = new Untie(); Run(u, 2.2f, true, true); Run(u, 5, false, false); Assert.IsTrue(u.Done); Assert.AreEqual(1, u.Part, 1e-4f); }
        [Test] public void The_moment_it_comes_loose_is_told_only_once() { var u = new Untie(); int n = 0; for (int i = 0; i < 400; i++) if (u.Tick(0.02f, true, true)) n++; Assert.AreEqual(1, n); }
    }
}
