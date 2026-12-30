using System;

namespace Ryugu
{
    public enum Swapped { None, Normal, Perfect, TooFar }

    /// <summary>二人の息と、交代。泳いでいる人の輪はちぢみ、カメの泡で休んでいる人の輪は広がる。二つが重なった瞬間に代わると「息ぴったり」</summary>
    public sealed class Pair
    {
        const float REACH = 6, SAME = 0.06f, APART = 0.15f, GIFT = 0.15f;
        readonly Breath[] breath = { Breath.Of(false), Breath.Of(true) }; bool ready;
        /// <summary>二人が離ればなれ（沈んだ機亀の場面）。交代できない</summary>
        public bool apart;
        /// <summary>泳いでいる人（0 = 紅、1 = 蒼）</summary>
        public int Lead { get; private set; }
        public int Rest { get { return 1 - Lead; } }
        public int Perfects { get; private set; }
        public Breath Of(int who) { return breath[who]; }

        /// <summary>輪が重なっている（一度はなれてから、また重なったときだけ）</summary>
        public bool Matching { get { return ready && !apart && Gap < SAME; } }
        float Gap { get { return Math.Abs(breath[0].Level - breath[1].Level); } }

        /// <param name="bubble">休んでいる人が、カメの泡の中にいる</param>
        public void Tick(float dt, bool bubble) { breath[Lead].Swim(dt); if (bubble) breath[Rest].Rest(dt); else breath[Rest].Swim(dt); if (Gap > APART) ready = true; }

        /// <param name="distance">泳いでいる人から、カメまで（m）</param>
        public Swapped Swap(float distance)
        {
            if (apart || distance > REACH) return Swapped.TooFar; bool match = Matching; Lead = Rest; if (!match) return Swapped.Normal;
            ready = false; Perfects++; breath[0].Fill(GIFT); breath[1].Fill(GIFT); return Swapped.Perfect;
        }
        /// <summary>物語の都合で、泳ぐ人を決める</summary>
        public void Hand(int who) { Lead = who; }
    }
}
