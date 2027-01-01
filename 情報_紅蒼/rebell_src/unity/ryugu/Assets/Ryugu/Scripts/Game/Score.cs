using System;

namespace Ryugu
{
    /// <summary>結果の評価。見つけた物と、二人の息の合い方が中心。時間は、少しだけ</summary>
    public struct Score
    {
        public const int SHELLS = 24, FRIENDS = 8;
        public int shells, friends, perfects, chain, saved; public float seconds;
        static float Part(float v, float full) { return Math.Min(1, Math.Max(0, v / full)); }
        public int Points
        {
            get { float time = 1 - Part(seconds / 60 - 16, 14); return (int)Math.Round(42 * Part(shells, SHELLS) + 22 * Part(friends, FRIENDS) + 13 * Part(perfects, 10) + 13 * Part(chain, 26) + 5 * time * Part(shells + friends, 8) + 5 * (1 - Part(Math.Max(0, saved - 1), 4))); }
        }
        public char Rank { get { int p = Points; return p >= 90 ? 'S' : p >= 74 ? 'A' : p >= 50 ? 'B' : p >= 28 ? 'C' : 'D'; } }
    }
}
