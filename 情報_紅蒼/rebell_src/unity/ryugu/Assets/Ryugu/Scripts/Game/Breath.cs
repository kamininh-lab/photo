namespace Ryugu
{
    /// <summary>1 人分の息（1 = いっぱい、0 = からっぽ）。紅は短い（40 秒）、蒼は長い（60 秒）</summary>
    public sealed class Breath
    {
        const float KURENAI = 40, AOI = 60, RECOVER = 25;
        readonly float hold; float level = 1;
        /// <summary>減り方をゆるめる（1 = ふつう。同じ所で何度も助けてもらったとき、小さくなる）</summary>
        public float ease = 1;
        public float Level { get { return level; } }
        public bool Empty { get { return level <= 0; } }

        Breath(float seconds) { hold = seconds; }
        public static Breath Of(bool aoi) { return new Breath(aoi ? AOI : KURENAI); }

        public void Swim(float dt) { Take(dt / hold); }
        /// <summary>カメの空気の泡の中で、息をととのえる</summary>
        public void Rest(float dt) { Fill(dt / RECOVER); }
        public void Spend(float part) { Take(part); }
        public void Fill(float part) { level = System.Math.Min(1, level + part); }
        void Take(float part) { level = System.Math.Max(0, level - part * ease); }
    }
}
