using NUnit.Framework;

namespace Ryugu.Tests
{
    /// <summary>結果の評価。寄り道なので、はじめて遊んだ人でも B が見える所に置く</summary>
    public sealed class ScoreTests
    {
        static char R(int shells, int friends, int perfects, int chain, float minutes, int saved) { return new Score { shells = shells, friends = friends, perfects = perfects, chain = chain, seconds = minutes * 60, saved = saved }.Rank; }
        [Test] public void Finding_everything_gently_is_an_S() { Assert.AreEqual('S', R(24, 8, 14, 20, 13, 0)); }
        [Test] public void An_ordinary_first_visit_is_a_B() { Assert.AreEqual('B', R(14, 5, 4, 7, 15, 2)); }
        [Test] public void Rushing_through_is_a_D() { Assert.AreEqual('D', R(2, 0, 0, 1, 6, 4)); }
        [Test] public void Being_rescued_once_does_not_spoil_a_good_dive() { Assert.AreEqual(R(20, 7, 10, 14, 14, 0), R(20, 7, 10, 14, 14, 1)); }
        [Test] public void More_shells_never_lower_the_points() { int was = -1; for (int i = 0; i <= 24; i++) { int p = new Score { shells = i, friends = 3, perfects = 3, chain = 5, seconds = 900 }.Points; Assert.GreaterOrEqual(p, was); was = p; } }
        [Test] public void A_longer_chain_in_the_tide_is_worth_more() { int P(int chain) { return new Score { shells = 10, chain = chain, seconds = 900 }.Points; } Assert.Greater(P(26), P(14)); Assert.AreEqual(P(26), P(46)); }
        [Test] public void Points_stay_between_0_and_100() { Assert.That(new Score { shells = 24, friends = 8, perfects = 99, chain = 99, seconds = 1 }.Points, Is.InRange(95, 100)); Assert.That(new Score { seconds = 9999, saved = 50 }.Points, Is.InRange(0, 20)); }
        [Test] public void Taking_your_time_is_not_punished_much() { Assert.AreEqual('A', R(24, 8, 14, 20, 40, 0) == 'S' ? 'A' : R(24, 8, 14, 20, 40, 0)); }
    }
}
