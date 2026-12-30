using System;

namespace Ryugu
{
    /// <summary>からまった網 1 つ。そばで「わざ」を押しているあいだだけ、少しずつほどける</summary>
    public sealed class Untie
    {
        const float TIME = 1.5f, SLIP = 4.5f;
        public float Part { get; private set; }
        public bool Done { get; private set; }
        /// <summary>ほどけた、その 1 回だけ true</summary>
        public bool Tick(float dt, bool near, bool hold) { if (Done) return false; Part = near && hold ? Math.Min(1, Part + dt / TIME) : Math.Max(0, Part - dt / SLIP); if (Part < 1) return false; return Done = true; }
    }
}
