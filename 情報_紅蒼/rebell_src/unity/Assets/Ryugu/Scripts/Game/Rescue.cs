using System;

namespace Ryugu
{
    /// <summary>息が切れて、カメに助けてもらった回数。同じ所で 3 回になったら、息の減り方を少しゆるめる（次の所へ着いたら、もとにもどす）</summary>
    public sealed class Rescue
    {
        const int PATIENCE = 3; int place = -1, count;
        public int Total { get; private set; }
        public float Ease { get { return count < PATIENCE ? 1 : Math.Max(0.45f, 0.8f - 0.1f * (count - PATIENCE)); } }
        public void Saved(int at) { Total++; if (at != place) { place = at; count = 0; } count++; }
        public void Reached(int at) { if (at != place) { place = at; count = 0; } }
    }
}
